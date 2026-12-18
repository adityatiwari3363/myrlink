import { text, type Locale } from "./i18n";
export type StoragePlan = {
  cameras: number;
  days: number;
  bitrate: number;
  hours: number;
};
export function estimateStorage(
  plan: StoragePlan,
): { dailyGb: number; totalTb: number } | null {
  const { cameras, days, bitrate, hours } = plan;
  if (
    !Number.isInteger(cameras) ||
    cameras < 1 ||
    cameras > 128 ||
    !Number.isInteger(days) ||
    days < 1 ||
    days > 90 ||
    !Number.isFinite(bitrate) ||
    bitrate < 0.5 ||
    bitrate > 32 ||
    !Number.isInteger(hours) ||
    hours < 1 ||
    hours > 24
  )
    return null;
  const dailyGb = (cameras * bitrate * 3600 * hours) / 8 / 1000;
  return { dailyGb, totalTb: (dailyGb * days) / 1000 };
}
export const projectOptions = {
  platform: [
    { value: "web", en: "Web application", ar: "تطبيق ويب" },
    { value: "mobile", en: "Mobile application", ar: "تطبيق جوال" },
    {
      value: "internal",
      en: "Internal business tool",
      ar: "أداة أعمال داخلية",
    },
  ],
  focus: [
    { value: "automation", en: "Workflow automation", ar: "أتمتة سير العمل" },
    {
      value: "reporting",
      en: "Reporting & dashboards",
      ar: "التقارير ولوحات المعلومات",
    },
    { value: "integration", en: "Systems integration", ar: "تكامل الأنظمة" },
  ],
  approach: [
    {
      value: "phased",
      en: "Start with a focused first release",
      ar: "البدء بإصدار أولي محدد",
    },
    {
      value: "defined",
      en: "Explore a defined project scope",
      ar: "تحديد نطاق مشروع واضح",
    },
    {
      value: "ongoing",
      en: "Discuss ongoing development",
      ar: "مناقشة تطوير مستمر",
    },
  ],
} as const;
export type ProjectPlan = { platform: string; focus: string; approach: string };
export function serializeProjectPlan(plan: ProjectPlan) {
  return [plan.platform, plan.focus, plan.approach].join(".");
}
export function briefFromPlan(
  raw: unknown,
  product: unknown,
  locale: Locale = "en",
): string {
  if (typeof raw !== "string" || raw.length > 80) return "";
  const parts = raw.split(".");
  if (product === "custom-software" && parts.length === 3) {
    const platform = projectOptions.platform.find((o) => o.value === parts[0]);
    const focus = projectOptions.focus.find((o) => o.value === parts[1]);
    const approach = projectOptions.approach.find((o) => o.value === parts[2]);
    if (!platform || !focus || !approach) return "";
    return [
      text(
        locale,
        "I would like to discuss a software project.",
        "أرغب في مناقشة مشروع برمجي.",
      ),
      text(
        locale,
        `Application: ${platform.en}`,
        `نوع التطبيق: ${platform.ar}`,
      ),
      text(locale, `Priority: ${focus.en}`, `الأولوية: ${focus.ar}`),
      text(locale, `Approach: ${approach.en}`, `المنهج: ${approach.ar}`),
      text(
        locale,
        "Please help me review requirements, feasibility and next steps.",
        "يرجى مساعدتي في مراجعة المتطلبات والجدوى والخطوات التالية.",
      ),
    ].join("\n");
  }
  if (product === "ip-cctv" && parts.length === 5 && parts[0] === "storage") {
    const [cameras, days, bitrate, hours] = parts.slice(1).map(Number);
    const estimate = estimateStorage({ cameras, days, bitrate, hours });
    if (!estimate) return "";
    return text(
      locale,
      `Please discuss an IP CCTV plan for ${cameras} cameras at ${bitrate} Mbps, recording ${hours} hours/day for ${days} days. Raw estimated storage: ${estimate.totalTb.toFixed(2)} TB, excluding overhead, redundancy and free space. Please verify the final design.`,
      `أرغب في مناقشة منظومة تضم ${cameras} كاميرا بمعدل ${bitrate} ميجابت/ثانية، وتسجيل ${hours} ساعة يومياً لمدة ${days} يوماً. السعة التقديرية الأولية ${estimate.totalTb.toFixed(2)} تيرابايت دون نفقات إضافية أو تكرار أو مساحة حرة. يرجى التحقق من التصميم النهائي.`,
    );
  }
  return "";
}
