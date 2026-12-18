export const invoicingIntegration = {
  en: {
    title: "ZATCA Phase 2 integration",
    intro:
      "The connection to ZATCA’s FATOORA platform is planned. Product verification is pending.",
    guidanceLabel: "Read ZATCA’s e-invoicing guidelines",
    guidanceUrl:
      "https://www.zatca.gov.sa/en/E-Invoicing/Introduction/Guidelines/Documents/E-Invoicing_Detailed__Guideline.pdf#page=31",
    workflows: [
      {
        icon: "layers",
        title: "FATOORA onboarding",
        description:
          "Onboard each invoicing solution unit under the relevant taxpayer account before it can submit live invoices.",
      },
      {
        icon: "check",
        title: "Standard invoice clearance",
        description:
          "Submit standard tax invoices as XML to FATOORA for clearance before sharing the cleared invoice with the buyer.",
      },
      {
        icon: "clock",
        title: "Simplified invoice reporting",
        description:
          "Report simplified tax invoices to FATOORA within 24 hours of issuance and record the platform’s response.",
      },
    ],
  },
  ar: {
    title: "الربط مع هيئة الزكاة والضريبة والجمارك — المرحلة الثانية",
    intro:
      "الربط مع منصة فاتورة التابعة للهيئة مخطط له، وما زال التحقق من توافق النظام قيد الانتظار.",
    guidanceLabel: "اطّلع على دليل الهيئة للفوترة الإلكترونية",
    guidanceUrl:
      "https://www.zatca.gov.sa/ar/E-Invoicing/Introduction/Guidelines/Documents/E-Invoicing-Detailed-Guidelines.pdf",
    workflows: [
      {
        icon: "layers",
        title: "التهيئة على منصة فاتورة",
        description:
          "تهيئة كل وحدة من وحدات نظام الفوترة ضمن حساب المكلف المعني قبل إرسال الفواتير في بيئة الإنتاج.",
      },
      {
        icon: "check",
        title: "اعتماد الفواتير الضريبية",
        description:
          "إرسال الفواتير الضريبية بصيغة XML إلى منصة فاتورة للاعتماد قبل مشاركة الفاتورة المعتمدة مع المشتري.",
      },
      {
        icon: "clock",
        title: "الإبلاغ عن الفواتير المبسطة",
        description:
          "إرسال الفواتير الضريبية المبسطة إلى منصة فاتورة خلال 24 ساعة من إصدارها وتسجيل رد المنصة.",
      },
    ],
  },
} as const;
