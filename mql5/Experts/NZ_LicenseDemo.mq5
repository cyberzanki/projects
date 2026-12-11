//+------------------------------------------------------------------+
//| NZ_LicenseDemo.mq5                                               |
//| Reference integration of NZ_License.mqh. Places no orders: it    |
//| only shows where the gate goes inside a real EA.                 |
//+------------------------------------------------------------------+
#property copyright "NZ Trading Pro"
#property version   "1.00"

#include <NZ/NZ_License.mqh>

//=== INPUTS
input string InpLicenseKey = "";                      // License key (NZ-XXXX-XXXX-XXXX-XXXX)
input string InpBotName    = "NZ FAILAKA Turbo V10";  // Must match the issued bot name

//=== GLOBALS
CNZLicense g_license;
string     g_lastShown = "";

//+------------------------------------------------------------------+
int OnInit()
  {
   if(!g_license.Init(InpLicenseKey, InpBotName))
      return(INIT_PARAMETERS_INCORRECT);
   if(!EventSetTimer(5))
     {
      Print("NZ License demo: EventSetTimer failed, error ", GetLastError());
      return(INIT_FAILED);
     }
   return(INIT_SUCCEEDED);
  }

//+------------------------------------------------------------------+
void OnDeinit(const int reason)
  {
   EventKillTimer();
   Comment("");
  }

//+------------------------------------------------------------------+
void OnTimer()
  {
   g_license.Poll();
   string shown = "NZ License: " + g_license.LastStatus() +
                  (g_license.CanTrade() ? " | new entries allowed" : " | new entries blocked");
   if(shown != g_lastShown)
     {
      g_lastShown = shown;
      Comment(shown);
     }
  }

//+------------------------------------------------------------------+
void OnTick()
  {
   // Manage open positions here (trailing, exits) BEFORE the gate.
   if(!g_license.CanTrade())
      return;
   // New-entry logic goes here.
  }
//+------------------------------------------------------------------+
