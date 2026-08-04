"use client";

export default function SettingsPanel({
  templates,
  templateId,
  settings,
  onTemplateChange,
  onSettingChange,
}) {
  return (
    <section className="space-y-4">
      <div className="rounded-3xl bg-white p-5 shadow-card">
        <h2 className="text-base font-bold text-text">2. เทมเพลตจิ๊กซอว์</h2>
        <p className="mt-1 text-xs text-text/55">
          เลือกสไตล์ — เพิ่มเทมเพลตใหม่ได้โดยไม่ต้องแก้ตัวสร้างหลัก
        </p>
        <div className="mt-3 grid gap-2">
          {templates.map((item) => {
            const active = item.id === templateId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTemplateChange(item.id)}
                className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                  active
                    ? "border-primary bg-secondary/50 shadow-soft"
                    : "border-secondary/80 bg-background hover:border-primary/40"
                }`}
              >
                <span className="block text-sm font-semibold text-text">
                  {item.label}
                </span>
                <span className="mt-0.5 block text-xs text-text/55">
                  {item.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-card">
        <h2 className="text-base font-bold text-text">3. ตั้งค่า</h2>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="block text-xs font-semibold text-text/70">
            แถว (Rows)
            <input
              type="number"
              min={1}
              max={20}
              value={settings.rows}
              onChange={(e) =>
                onSettingChange("rows", Number(e.target.value) || 1)
              }
              className="mt-1 w-full rounded-2xl border border-secondary bg-background px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </label>
          <label className="block text-xs font-semibold text-text/70">
            คอลัมน์ (Columns)
            <input
              type="number"
              min={1}
              max={20}
              value={settings.columns}
              onChange={(e) =>
                onSettingChange("columns", Number(e.target.value) || 1)
              }
              className="mt-1 w-full rounded-2xl border border-secondary bg-background px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </label>
          <label className="block text-xs font-semibold text-text/70">
            ขนาดชิ้น / เดือย
            <input
              type="range"
              min={10}
              max={100}
              value={settings.pieceSize}
              onChange={(e) =>
                onSettingChange("pieceSize", Number(e.target.value))
              }
              className="mt-2 w-full accent-primary"
            />
            <span className="mt-1 block text-[11px] font-normal text-text/45">
              {settings.pieceSize}
            </span>
          </label>
          <label className="block text-xs font-semibold text-text/70">
            ความหนาเส้น
            <input
              type="number"
              min={0.5}
              max={8}
              step={0.5}
              value={settings.borderWidth}
              onChange={(e) =>
                onSettingChange("borderWidth", Number(e.target.value) || 1)
              }
              className="mt-1 w-full rounded-2xl border border-secondary bg-background px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </label>
          <label className="col-span-2 block text-xs font-semibold text-text/70">
            สีเส้นตัด
            <div className="mt-1 flex items-center gap-2">
              <input
                type="color"
                value={settings.borderColor}
                onChange={(e) => onSettingChange("borderColor", e.target.value)}
                className="h-10 w-14 cursor-pointer rounded-xl border border-secondary bg-background p-1"
              />
              <input
                type="text"
                value={settings.borderColor}
                onChange={(e) => onSettingChange("borderColor", e.target.value)}
                className="w-full rounded-2xl border border-secondary bg-background px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          </label>
        </div>

        <div className="mt-4 border-t border-secondary/60 pt-4">
          <p className="mb-2 text-xs font-semibold text-text/70">
            อัตราส่วนหน้า
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              [
                "image",
                "ตามรูป",
                "ไม่ฟิก A4 · ได้รูปครบเต็มแผ่น",
              ],
              [
                "a4",
                "A4 แนวตั้ง",
                "บังคับ 210 × 297 mm (อาจมีขอบขาว)",
              ],
            ].map(([value, title, hint]) => {
              const active = (settings.pageAspect || "image") === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => onSettingChange("pageAspect", value)}
                  className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                    active
                      ? "border-primary bg-secondary/50 shadow-soft"
                      : "border-secondary/80 bg-background hover:border-primary/40"
                  }`}
                >
                  <span className="block text-sm font-semibold text-text">
                    {title}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-text/55">
                    {hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {(settings.pageAspect || "image") === "a4" ? (
          <div className="mt-4 border-t border-secondary/60 pt-4">
            <p className="mb-2 text-xs font-semibold text-text/70">
              การจัดวางรูปบนหน้า A4
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                ["contain", "เต็มภาพ", "ไม่ตัดขอบ (อาจมีขอบขาว)"],
                ["cover", "เต็มหน้า", "เติมเต็มหน้า (อาจตัดขอบ)"],
              ].map(([value, title, hint]) => {
                const active = (settings.imageFit || "contain") === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onSettingChange("imageFit", value)}
                    className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                      active
                        ? "border-primary bg-secondary/50 shadow-soft"
                        : "border-secondary/80 bg-background hover:border-primary/40"
                    }`}
                  >
                    <span className="block text-sm font-semibold text-text">
                      {title}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-text/55">
                      {hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="mt-3 rounded-2xl bg-emerald-50 px-3 py-2 text-[11px] text-emerald-800">
            แผ่นจิ๊กซอว์ชิดขอบรูปเต็มแผ่น — ไม่มีขอบขาว
          </p>
        )}

        <div className="mt-4 space-y-2 border-t border-secondary/60 pt-4">
          {[
            ["showCuttingLine", "แสดงเส้นตัด (Cutting Line)"],
            ["showPieceNumber", "แสดงหมายเลขชิ้นส่วน"],
            ["showOuterBorder", "แสดงขอบนอก"],
          ].map(([key, label]) => (
            <label
              key={key}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-background px-3 py-2.5"
            >
              <span className="text-sm font-medium text-text">{label}</span>
              <button
                type="button"
                role="switch"
                aria-checked={settings[key]}
                onClick={() => onSettingChange(key, !settings[key])}
                className={`relative h-7 w-12 rounded-full transition ${
                  settings[key] ? "bg-accent" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition ${
                    settings[key] ? "left-5" : "left-0.5"
                  }`}
                />
              </button>
            </label>
          ))}
        </div>
      </div>
    </section>
  );
}
