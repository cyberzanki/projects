//+------------------------------------------------------------------+
//| NZ_LicenseTest.mq5                                               |
//| Self-test for NZ_License.mqh: SHA-256 / HMAC known answers, then |
//| an optional live check against the license server.               |
//+------------------------------------------------------------------+
#property copyright "NZ Trading Pro"
#property version   "1.00"
#property script_show_inputs

#include <NZ/NZ_License.mqh>

//=== INPUTS
input string InpLicenseKey = "";                      // License key for the live check (empty = skip)
input string InpBotName    = "NZ FAILAKA Turbo V10";  // Bot name exactly as issued

//+------------------------------------------------------------------+
//| Report one known-answer comparison.                              |
//+------------------------------------------------------------------+
bool Expect(const string label, const string actual, const string expected)
  {
   bool pass = (actual == expected);
   Print(pass ? "PASS " : "FAIL ", label, " got=", actual);
   return(pass);
  }

//+------------------------------------------------------------------+
void OnStart()
  {
   int failed = 0;

   uchar abc[];
   uchar digest[];
   NZ_AsciiBytes("abc", abc);
   string shaHex = NZ_Sha256(abc, digest) ? NZ_Hex(digest) : "error";
   if(!Expect("sha256(abc)", shaHex, "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"))
      failed++;

   string mac = "";
   NZ_HmacSha256Hex("Jefe", "what do ya want for nothing?", mac);
   if(!Expect("rfc4231 case 2", mac, "5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843"))
      failed++;

   string longKey = "";
   for(int i = 0; i < 100; i++)
      longKey += "K";
   NZ_HmacSha256Hex(longKey, "v1|ok|1|b|0|abcdefABCDEF1234|1", mac);
   if(!Expect("long key", mac, "9b153d70fce88908ab73cd8f6a6cc5c4ac1f43c40896eae3f043aefaca69a2c0"))
      failed++;

   NZ_HmacSha256Hex("nz-test-secret-0123456789abcdef0123",
                    "v1|ok|25316500|NZ FAILAKA Turbo V10|1798934400|abcdefABCDEF1234|1765450000", mac);
   if(!Expect("server vector", mac, "90bc30d208b2778b49a453f45117c18e3c4b90ef0b692f8f26a748c9b587ea61"))
      failed++;

   Print(failed == 0 ? "NZ License self-test: ALL PASSED" : "NZ License self-test: FAILURES=" + IntegerToString(failed));

   if(StringLen(InpLicenseKey) == 0)
      return;

   CNZLicense lic;
   if(!lic.Init(InpLicenseKey, InpBotName))
     {
      Print("Live check skipped: ", lic.LastStatus());
      return;
     }
   lic.Poll();
   Print("Live check: status=", lic.LastStatus(), " canTrade=", (lic.CanTrade() ? "true" : "false"),
         " expiryUnix=", lic.ExpiryUnix());
  }
//+------------------------------------------------------------------+
