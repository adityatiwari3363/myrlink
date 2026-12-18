// Original, offline canvas animation. No remote assets or customer data.
/* eslint-disable security/detect-non-literal-fs-filename */
// Indices below are bounded animation stages and fixed local label arrays.
/* eslint-disable security/detect-object-injection */
import { chromium } from "@playwright/test";
import { mkdir, copyFile, writeFile, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const output = resolve("public/media");
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  for (const locale of ["en", "ar"]) {
    const name = `ip-pbx-workflow${locale === "ar" ? "-ar" : ""}`;
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: {
        dir: resolve("docs/demo-recordings"),
        size: { width: 1280, height: 720 },
      },
    });
    const page = await context.newPage();
    await page.setContent(
      '<html><body style="margin:0;overflow:hidden"><canvas style="position:absolute;left:0;top:0;display:block" width="1280" height="720"></canvas></body></html>',
    );
    const fontSource =
      locale === "ar"
        ? "ibm-plex-sans-arabic-regular.ttf"
        : "inter-latin-variable.woff2";
    const fontBytes = await readFile(resolve("public/fonts", fontSource));
    await page.evaluate(
      async ({ bytes, family, variable }) => {
        const font = new FontFace(family, new Uint8Array(bytes).buffer, {
          weight: variable ? "100 900" : "400",
        });
        await font.load();
        document.fonts.add(font);
      },
      {
        bytes: [...fontBytes],
        family: locale === "ar" ? "WorkflowArabic" : "WorkflowEnglish",
        variable: locale === "en",
      },
    );
    const descriptions = await page.evaluate((language) => {
      const ar = language === "ar";
      document.documentElement.lang = ar ? "ar-SA" : "en";
      document.documentElement.dir = ar ? "rtl" : "ltr";
      const titles = ar
        ? [
            "وصول المكالمة",
            "استقبال المكالمة في المقسم",
            "اختيار القسم",
            "رنين التحويلة المناسبة",
            "محادثة وتسجيل تفاصيل المكالمة",
          ]
        : [
            "A customer calls your business",
            "The call reaches your IP-PBX",
            "The voice menu guides the caller",
            "The right extension rings",
            "Talk, then review the call record",
          ];
      const descriptions = ar
        ? [
            "يتصل العميل برقم الشركة عبر شبكة الهاتف.",
            "يرسل مزود SIP المكالمة إلى المقسم عبر الشبكة.",
            "مثال: اضغط ١ للمبيعات أو ٢ للدعم الفني.",
            "يوجه المقسم المكالمة إلى تحويلة متاحة في القسم المختار.",
            "ينتقل الصوت في الاتجاهين. يمكن حفظ الوقت والمدة والنتيجة في سجل المكالمات.",
          ]
        : [
            "A customer dials your business number over the telephone network.",
            "Your SIP provider delivers the incoming call to the PBX over the network.",
            "Example: press 1 for Sales, or press 2 for Support.",
            "The PBX routes the call to an available extension in the selected team.",
            "Voice flows both ways. Time, duration and outcome can appear in the call log.",
          ];
      const labels = ar
        ? ["المتصل", "مزود SIP", "مقسم IP-PBX", "فريق الدعم"]
        : ["CUSTOMER", "SIP PROVIDER", "IP-PBX", "SUPPORT TEAM"];
      const subtitles = ar
        ? ["رقم الشركة", "شبكة الهاتف", "قواعد التوجيه", "التحويلة ٢٠١"]
        : [
            "Business number",
            "Telephone network",
            "Routing rules",
            "Extension 201",
          ];
      const canvas = document.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      let start;
      function text(value, x, y, size = 22, color = "#eef0ff", align = "left") {
        ctx.font = `${size >= 30 ? 600 : 400} ${size}px ${ar ? "WorkflowArabic" : "WorkflowEnglish"}, Arial, sans-serif`;
        ctx.fillStyle = color;
        ctx.textAlign = align;
        ctx.direction = /[\u0600-\u06ff]/.test(value) ? "rtl" : "ltr";
        ctx.fillText(value, x, y);
      }
      function box(x, y, w, h, fill, stroke = "#343c65", radius = 20) {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, radius);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      function line(x1, x2, y, active, time, reverse = false) {
        ctx.strokeStyle = active ? "#a8a0ff" : "#343c65";
        ctx.lineWidth = active ? 4 : 2;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();
        if (active)
          for (let k = 0; k < 3; k++) {
            let p = (time * 0.5 + k / 3) % 1;
            if (reverse) p = 1 - p;
            ctx.beginPath();
            ctx.arc(x1 + (x2 - x1) * p, y, 5, 0, Math.PI * 2);
            ctx.fillStyle = "#f6b6d7";
            ctx.fill();
          }
      }
      function render(now) {
        if (start === undefined) start = now;
        const t = Math.min((now - start) / 1000, 24.99),
          step = Math.min(Math.floor(t / 5), 4);
        const gradient = ctx.createLinearGradient(0, 0, 1280, 720);
        gradient.addColorStop(0, "#101329");
        gradient.addColorStop(1, "#20204d");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1280, 720);
        ctx.strokeStyle = "#ffffff06";
        ctx.lineWidth = 1;
        for (let x = 0; x < 1280; x += 40) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, 720);
          ctx.stroke();
        }
        for (let y = 0; y < 720; y += 40) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(1280, y);
          ctx.stroke();
        }
        text("MYRLINK  /  IP-PBX", 64, 55, 17, "#c0baff");
        text(
          ar ? "كيف يعمل مقسم IP-PBX؟" : "How does an IP-PBX work?",
          ar ? 1216 : 64,
          116,
          42,
          "#ffffff",
          ar ? "right" : "left",
        );
        text(
          ar
            ? "شرح توضيحي • دون اتصال مباشر"
            : "WORKFLOW EXPLAINER  ·  ILLUSTRATIVE EXAMPLE",
          1216,
          55,
          14,
          "#b8bfdc",
          "right",
        );
        const centers = [170, 480, 790, 1100];
        for (let i = 0; i < 3; i++)
          line(centers[i] + 106, centers[i + 1] - 106, 322, step >= i, t);
        if (step === 4)
          for (let i = 0; i < 3; i++)
            line(centers[i] + 106, centers[i + 1] - 106, 350, true, t, true);
        centers.forEach((x, i) => {
          const active =
            i === (step === 0 ? 0 : step < 3 ? 2 : 3) ||
            (step === 4 && i === 2);
          const pulse = active ? Math.sin(t * 4) * 0.07 + 0.16 : 0;
          ctx.shadowColor = "#9186ff";
          ctx.shadowBlur = active ? 20 + pulse * 50 : 0;
          box(
            x - 106,
            240,
            212,
            182,
            active ? "#373179" : "#1b2140",
            active ? "#a49aff" : "#343c65",
          );
          ctx.shadowBlur = 0;
          // Simple drawn phone / provider / server / extension symbols.
          ctx.strokeStyle = active ? "#f6b6d7" : "#a6add5";
          ctx.lineWidth = 4;
          if (i === 0 || i === 3) {
            ctx.beginPath();
            ctx.roundRect(x - 19, 263, 38, 57, 8);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x - 8, 307);
            ctx.lineTo(x + 8, 307);
            ctx.stroke();
            if (active) {
              ctx.beginPath();
              ctx.arc(x, 290, 42, -0.7, 0.7);
              ctx.stroke();
            }
          } else {
            for (let j = 0; j < 3; j++) {
              ctx.beginPath();
              ctx.roundRect(x - 31, 263 + j * 18, 62, 13, 3);
              ctx.stroke();
              ctx.fillStyle = "#f6b6d7";
              ctx.fillRect(x - 23, 267 + j * 18, 5, 5);
            }
          }
          text(labels[i], x, 365, 19, "#ffffff", "center");
          text(subtitles[i], x, 398, 16, "#bdc4e1", "center");
        });
        if (step === 2) {
          box(662, 158, 256, 56, "#443467", "#e8a5cd", 12);
          text(
            ar ? "١ مبيعات  /  ٢ دعم" : "1  Sales   /   2  Support",
            790,
            193,
            20,
            "#ffe0ef",
            "center",
          );
        }
        if (step >= 3) {
          box(1000, 445, 200, 41, "#203f45", "#65d9bd", 12);
          text(
            ar ? "تم اختيار الدعم" : "Support selected",
            1100,
            472,
            17,
            "#99f2d8",
            "center",
          );
        }
        if (step === 4) {
          box(665, 445, 250, 41, "#203f45", "#65d9bd", 12);
          text(
            ar ? "صوت في الاتجاهين" : "Two-way voice · RTP",
            790,
            472,
            17,
            "#99f2d8",
            "center",
          );
        }
        text(`0${step + 1} / 05`, 64, 543, 20, "#f6b6d7");
        text(
          titles[step],
          ar ? 1216 : 64,
          590,
          34,
          "#ffffff",
          ar ? "right" : "left",
        );
        text(
          descriptions[step],
          ar ? 1216 : 64,
          631,
          20,
          "#c5cbe3",
          ar ? "right" : "left",
        );
        for (let i = 0; i < 5; i++) {
          box(64 + i * 232, 664, 216, 5, "#343c65", "#343c65", 2);
          const p = Math.max(0, Math.min(1, (t - i * 5) / 5));
          if (p > 0) {
            ctx.fillStyle = "#b8aaff";
            ctx.fillRect(64 + i * 232, 664, 216 * p, 5);
          }
        }
        text(
          ar
            ? "قد يختلف التوجيه ومسار الصوت حسب الإعداد."
            : "Routing and media paths vary by configuration.",
          64,
          703,
          13,
          "#9aa4c8",
        );
        requestAnimationFrame(render);
      }
      // Start explicitly so the recording has a clean, reproducible first frame.
      window.beginWorkflow = () => requestAnimationFrame(render);
      window.beginWorkflow();
      return descriptions;
    }, locale);
    await page.waitForTimeout(300);
    await page.screenshot({ path: resolve(output, `${name}-poster.png`) });
    await page.waitForTimeout(25000);
    const video = page.video();
    await context.close();
    await copyFile(await video.path(), resolve(output, `${name}-demo.webm`));
    await writeFile(
      resolve(output, `${name}-metadata.json`),
      JSON.stringify(
        {
          language: locale === "ar" ? "ar-SA" : "en",
          direction: locale === "ar" ? "rtl" : "ltr",
          fontFamily:
            locale === "ar"
              ? "WorkflowArabic / IBM Plex Sans Arabic"
              : "WorkflowEnglish / Inter",
          visibleText: "MYRLINK · " + descriptions.join(" "),
        },
        null,
        2,
      ),
    );
    const stamp = (n) => `00:${String(n).padStart(2, "0")}.000`;
    await writeFile(
      resolve(output, `${name}.vtt`),
      "WEBVTT\n\n" +
        descriptions
          .map(
            (caption, i) =>
              `${stamp(i * 5)} --> ${stamp((i + 1) * 5)}\n${caption}\n`,
          )
          .join("\n"),
    );
    console.log(`Created ${name}: five stages, 25 seconds, 1280x720.`);
  }
} finally {
  await browser.close();
}
