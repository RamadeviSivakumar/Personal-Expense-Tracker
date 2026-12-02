import sharp from "sharp";

async function resizeIcon() {
  await sharp("public/icons/icon-512.png")
    .resize(240, 240, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .extend({
      top: 136,
      bottom: 136,
      left: 136,
      right: 136,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toFile("public/icons/icon-512-new.png");

  console.log("New icon created with extra spacing!");
}

resizeIcon().catch(console.error);