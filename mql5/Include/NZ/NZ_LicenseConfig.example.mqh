//+------------------------------------------------------------------+
//| NZ_LicenseConfig.example.mqh                                     |
//| Copy this file to NZ_LicenseConfig.mqh in the same folder and    |
//| fill the real values. NZ_LicenseConfig.mqh is git-ignored.       |
//+------------------------------------------------------------------+
#ifndef NZ_LICENSE_CONFIG_MQH
#define NZ_LICENSE_CONFIG_MQH

// Edge function endpoint. Add its host to:
// Tools > Options > Expert Advisors > Allow WebRequest for listed URL
#define NZ_LICENSE_URL     "https://YOUR-PROJECT-REF.supabase.co/functions/v1/license-verify"

// Supabase publishable (anon) key. Public value, sent as the apikey header.
// Leave empty if the function gateway does not require it.
#define NZ_LICENSE_APIKEY  ""

// Must equal the LICENSE_HMAC_SECRET secret of the edge function.
// At least 32 characters. Never commit the real value.
#define NZ_LICENSE_SECRET  "CHANGE-ME"

#endif
//+------------------------------------------------------------------+
