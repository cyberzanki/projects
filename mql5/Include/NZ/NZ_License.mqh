//+------------------------------------------------------------------+
//| NZ_License.mqh                                                   |
//| Server-side license check for NZ Trading Pro Expert Advisors.    |
//|                                                                  |
//| Protocol v1 (plain text, ASCII):                                 |
//|   request : v1|KEY|ACCOUNT|BOT|NONCE                             |
//|   response: v1|STATUS|ACCOUNT|BOT|EXPIRY|NONCE|SERVER_TS|HMAC    |
//| HMAC-SHA256(secret) covers everything before the last '|'.       |
//|                                                                  |
//| Usage: Init() in OnInit, Poll() in OnTimer, CanTrade() before    |
//| every NEW entry. Never gates management of open positions.       |
//|                                                                  |
//| Limitation: the HMAC secret is compiled into the .ex5. It stops  |
//| fake servers and casual spoofing, not a determined attacker who  |
//| patches the binary.                                              |
//+------------------------------------------------------------------+
#ifndef NZ_LICENSE_MQH
#define NZ_LICENSE_MQH

#include "NZ_LicenseConfig.mqh"

#define NZ_LIC_PROTOCOL        "v1"
#define NZ_LIC_TIMEOUT_MS      5000
#define NZ_LIC_OK_INTERVAL     ((ulong)3600000)
#define NZ_LIC_REJECT_INTERVAL ((ulong)300000)
#define NZ_LIC_RETRY_INTERVAL  ((ulong)60000)
#define NZ_LIC_WAIT_INTERVAL   ((ulong)5000)
// SAFETY ADD-ON: keep trading allowed for this long after the last
// successful check when the server cannot be reached (measured with a
// monotonic tick counter, not the PC clock).
#define NZ_LIC_GRACE_MS        ((ulong)86400000)

//+------------------------------------------------------------------+
//| Copy an ASCII string into a byte array. False on non-ASCII.      |
//+------------------------------------------------------------------+
bool NZ_AsciiBytes(const string text, uchar &out[])
  {
   int n = StringLen(text);
   ArrayResize(out, n);
   for(int i = 0; i < n; i++)
     {
      ushort c = StringGetCharacter(text, i);
      if(c > 127)
         return(false);
      out[i] = (uchar)c;
     }
   return(true);
  }

//+------------------------------------------------------------------+
//| SHA-256 of a byte array. Result is 32 bytes.                     |
//+------------------------------------------------------------------+
bool NZ_Sha256(const uchar &data[], uchar &digest[])
  {
   uchar unusedKey[];
   ArrayResize(unusedKey, 0);
   ArrayResize(digest, 0);
   int n = CryptEncode(CRYPT_HASH_SHA256, data, unusedKey, digest);
   return(n == 32);
  }

//+------------------------------------------------------------------+
//| Lowercase hex encoding.                                          |
//+------------------------------------------------------------------+
string NZ_Hex(const uchar &bytes[])
  {
   string hex = "";
   int n = ArraySize(bytes);
   for(int i = 0; i < n; i++)
      hex += StringFormat("%02x", bytes[i]);
   return(hex);
  }

//+------------------------------------------------------------------+
//| HMAC-SHA256 (RFC 2104) over ASCII key and message, hex output.   |
//+------------------------------------------------------------------+
bool NZ_HmacSha256Hex(const string keyText, const string message, string &hexOut)
  {
   hexOut = "";
   uchar key[];
   uchar msg[];
   if(!NZ_AsciiBytes(keyText, key) || !NZ_AsciiBytes(message, msg))
      return(false);

   if(ArraySize(key) > 64)
     {
      uchar hashed[];
      if(!NZ_Sha256(key, hashed))
         return(false);
      ArrayResize(key, 32);
      ArrayCopy(key, hashed, 0, 0, 32);
     }

   uchar block[64];
   ArrayInitialize(block, 0);
   int keyLen = ArraySize(key);
   for(int i = 0; i < keyLen; i++)
      block[i] = key[i];

   int msgLen = ArraySize(msg);
   uchar inner[];
   ArrayResize(inner, 64 + msgLen);
   for(int i = 0; i < 64; i++)
      inner[i] = (uchar)(block[i] ^ 0x36);
   for(int i = 0; i < msgLen; i++)
      inner[64 + i] = msg[i];

   uchar innerHash[];
   if(!NZ_Sha256(inner, innerHash))
      return(false);

   uchar outer[];
   ArrayResize(outer, 96);
   for(int i = 0; i < 64; i++)
      outer[i] = (uchar)(block[i] ^ 0x5c);
   for(int i = 0; i < 32; i++)
      outer[64 + i] = innerHash[i];

   uchar mac[];
   if(!NZ_Sha256(outer, mac))
      return(false);

   hexOut = NZ_Hex(mac);
   return(true);
  }

//+------------------------------------------------------------------+
//| Constant-length string comparison (no early exit).               |
//+------------------------------------------------------------------+
bool NZ_SafeEquals(const string a, const string b)
  {
   int n = StringLen(a);
   if(n != StringLen(b))
      return(false);
   int diff = 0;
   for(int i = 0; i < n; i++)
      diff |= (int)(StringGetCharacter(a, i) ^ StringGetCharacter(b, i));
   return(diff == 0);
  }

//+------------------------------------------------------------------+
//| License client.                                                  |
//+------------------------------------------------------------------+
class CNZLicense
  {
private:
   string            m_key;
   string            m_bot;
   string            m_status;
   bool              m_ready;
   bool              m_tester;
   bool              m_everOk;
   bool              m_hard;
   long              m_expiry;
   ulong             m_lastOkTick;
   ulong             m_nextPollTick;
   ulong             m_rng;

   void              SetStatus(const string status);
   string            Nonce(void);
   bool              IsKeyFormat(const string key) const;
   bool              IsBotName(const string bot) const;
   void              Check(void);
   void              Schedule(const ulong delayMs);

public:
                     CNZLicense(void);
   bool              Init(const string licenseKey, const string botName);
   void              Poll(void);
   bool              CanTrade(void);
   bool              IsHardReject(void) const { return(m_hard); }
   string            LastStatus(void) const   { return(m_status); }
   long              ExpiryUnix(void) const   { return(m_expiry); }
  };

//+------------------------------------------------------------------+
CNZLicense::CNZLicense(void)
  {
   m_key = "";
   m_bot = "";
   m_status = "not_initialized";
   m_ready = false;
   m_tester = false;
   m_everOk = false;
   m_hard = false;
   m_expiry = 0;
   m_lastOkTick = 0;
   m_nextPollTick = 0;
   m_rng = 0;
  }

//+------------------------------------------------------------------+
//| Validate inputs. Returns false when the EA should not start.     |
//+------------------------------------------------------------------+
bool CNZLicense::Init(const string licenseKey, const string botName)
  {
   m_tester = (MQLInfoInteger(MQL_TESTER) != 0 || MQLInfoInteger(MQL_OPTIMIZATION) != 0);

   string key = licenseKey;
   StringTrimLeft(key);
   StringTrimRight(key);
   StringToUpper(key);
   string bot = botName;
   StringTrimLeft(bot);
   StringTrimRight(bot);

   if(m_tester)
     {
      m_key = key;
      m_bot = bot;
      m_ready = true;
      SetStatus("tester_bypass");
      return(true);
     }

   string secret = NZ_LICENSE_SECRET;
   string url = NZ_LICENSE_URL;
   if(StringLen(secret) < 32 || StringLen(url) < 12 || StringFind(url, "https://") != 0)
     {
      SetStatus("config_missing");
      Print("NZ License: NZ_LicenseConfig.mqh is missing or incomplete (URL must be https, secret >= 32 chars).");
      return(false);
     }
   if(!IsKeyFormat(key))
     {
      SetStatus("bad_key_format");
      Print("NZ License: license key format must be NZ-XXXX-XXXX-XXXX-XXXX.");
      return(false);
     }
   if(!IsBotName(bot))
     {
      SetStatus("bad_bot_name");
      Print("NZ License: bot name must be 1-80 ASCII characters without '|'.");
      return(false);
     }

   m_key = key;
   m_bot = bot;
   m_rng = GetMicrosecondCount() ^ (GetTickCount64() << 21) ^ (ulong)TimeLocal() ^
           (ulong)AccountInfoInteger(ACCOUNT_LOGIN) ^ 0x1E3779B97F4A7C15;
   if(m_rng == 0)
      m_rng = 0x2545F4914F6CDD1D;
   m_ready = true;
   m_nextPollTick = 0;
   SetStatus("pending");
   return(true);
  }

//+------------------------------------------------------------------+
//| Call from OnTimer. Throttles itself.                             |
//+------------------------------------------------------------------+
void CNZLicense::Poll(void)
  {
   if(!m_ready || m_tester)
      return;
   if(GetTickCount64() < m_nextPollTick)
      return;
   Check();
  }

//+------------------------------------------------------------------+
//| True when a NEW entry is allowed.                                |
//+------------------------------------------------------------------+
bool CNZLicense::CanTrade(void)
  {
   if(m_tester)
      return(true);
   if(!m_ready || m_hard || !m_everOk)
      return(false);
   if(GetTickCount64() - m_lastOkTick > NZ_LIC_GRACE_MS)
     {
      SetStatus("offline_grace_expired");
      return(false);
     }
   return(true);
  }

//+------------------------------------------------------------------+
void CNZLicense::Schedule(const ulong delayMs)
  {
   m_nextPollTick = GetTickCount64() + delayMs;
  }

//+------------------------------------------------------------------+
void CNZLicense::SetStatus(const string status)
  {
   if(status == m_status)
      return;
   m_status = status;
   Print("NZ License [", m_bot, "]: ", status);
  }

//+------------------------------------------------------------------+
//| 32-char alphanumeric nonce from a private xorshift64 generator.  |
//| Does not touch MathSrand/MathRand used by the host EA.           |
//+------------------------------------------------------------------+
string CNZLicense::Nonce(void)
  {
   const string alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
   m_rng ^= GetMicrosecondCount();
   if(m_rng == 0)
      m_rng = 0x2545F4914F6CDD1D;
   string nonce = "";
   for(int i = 0; i < 32; i++)
     {
      m_rng ^= (m_rng << 13);
      m_rng ^= (m_rng >> 7);
      m_rng ^= (m_rng << 17);
      int idx = (int)(m_rng % 62);
      nonce += StringSubstr(alphabet, idx, 1);
     }
   return(nonce);
  }

//+------------------------------------------------------------------+
bool CNZLicense::IsKeyFormat(const string key) const
  {
   if(StringLen(key) != 22 || StringSubstr(key, 0, 3) != "NZ-")
      return(false);
   for(int i = 3; i < 22; i++)
     {
      ushort c = StringGetCharacter(key, i);
      bool dash = ((i - 3) % 5 == 4);
      if(dash)
        {
         if(c != '-')
            return(false);
        }
      else
         if(!((c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9')))
            return(false);
     }
   return(true);
  }

//+------------------------------------------------------------------+
bool CNZLicense::IsBotName(const string bot) const
  {
   int n = StringLen(bot);
   if(n < 1 || n > 80)
      return(false);
   for(int i = 0; i < n; i++)
     {
      ushort c = StringGetCharacter(bot, i);
      if(c < 32 || c > 126 || c == '|')
         return(false);
     }
   return(true);
  }

//+------------------------------------------------------------------+
//| One round trip to the license server.                            |
//+------------------------------------------------------------------+
void CNZLicense::Check(void)
  {
   long account = AccountInfoInteger(ACCOUNT_LOGIN);
   if(account <= 0)
     {
      SetStatus("waiting_account");
      Schedule(NZ_LIC_WAIT_INTERVAL);
      return;
     }

   string accountText = IntegerToString(account);
   string nonce = Nonce();
   string body = NZ_LIC_PROTOCOL + "|" + m_key + "|" + accountText + "|" + m_bot + "|" + nonce;

   int bodyLen = StringLen(body);
   char request[];
   ArrayResize(request, bodyLen);
   for(int i = 0; i < bodyLen; i++)
      request[i] = (char)StringGetCharacter(body, i);

   string headers = "Content-Type: text/plain\r\n";
   string apikey = NZ_LICENSE_APIKEY;
   if(StringLen(apikey) > 0)
      headers += "apikey: " + apikey + "\r\n";

   char response[];
   string responseHeaders = "";
   ResetLastError();
   int http = WebRequest("POST", NZ_LICENSE_URL, headers, NZ_LIC_TIMEOUT_MS, request, response, responseHeaders);
   if(http == -1)
     {
      int err = GetLastError();
      if(err == 4014)
         Print("NZ License: add ", NZ_LICENSE_URL,
               " to Tools > Options > Expert Advisors > Allow WebRequest for listed URL.");
      SetStatus("unreachable_" + IntegerToString(err));
      Schedule(NZ_LIC_RETRY_INTERVAL);
      return;
     }

   int respLen = ArraySize(response);
   uchar raw[];
   ArrayResize(raw, respLen);
   for(int i = 0; i < respLen; i++)
      raw[i] = (uchar)response[i];
   string text = CharArrayToString(raw, 0, respLen, CP_UTF8);
   StringTrimLeft(text);
   StringTrimRight(text);

   string parts[];
   ushort sep = StringGetCharacter("|", 0);
   if(StringSplit(text, sep, parts) != 8 || parts[0] != NZ_LIC_PROTOCOL)
     {
      SetStatus("bad_response_http_" + IntegerToString(http));
      Schedule(NZ_LIC_RETRY_INTERVAL);
      return;
     }

   string signedPart = parts[0];
   for(int i = 1; i < 7; i++)
      signedPart += "|" + parts[i];
   string expected = "";
   string received = parts[7];
   StringToLower(received);
   if(!NZ_HmacSha256Hex(NZ_LICENSE_SECRET, signedPart, expected) || !NZ_SafeEquals(expected, received))
     {
      SetStatus("bad_signature");
      Schedule(NZ_LIC_RETRY_INTERVAL);
      return;
     }
   if(parts[5] != nonce || parts[2] != accountText || parts[3] != m_bot)
     {
      SetStatus("mismatched_reply");
      Schedule(NZ_LIC_RETRY_INTERVAL);
      return;
     }

   string status = parts[1];
   if(status == "ok")
     {
      m_everOk = true;
      m_hard = false;
      m_lastOkTick = GetTickCount64();
      m_expiry = StringToInteger(parts[4]);
      SetStatus("ok");
      Schedule(NZ_LIC_OK_INTERVAL);
      return;
     }
   if(status == "invalid" || status == "suspended" || status == "revoked" || status == "expired" ||
      status == "account_mismatch" || status == "bot_mismatch")
     {
      m_hard = true;
      m_everOk = false;
      SetStatus(status);
      Schedule(NZ_LIC_REJECT_INTERVAL);
      return;
     }

   SetStatus("server_" + status);
   Schedule(NZ_LIC_RETRY_INTERVAL);
  }

#endif
//+------------------------------------------------------------------+
