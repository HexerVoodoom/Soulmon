/** Card 1080×1350 do mês, em canvas. Sem contexto 2D (ou canvas contaminado) rejeita e o compartilhamento vai só com texto. */
export async function desenharCardDoMes({ title, lines, sprite, petName }: { title: string; lines: string[]; sprite: string; petName?: string }): Promise<Blob> {
  const W = 1080, H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('sem canvas 2d');
  const img = await new Promise<HTMLImageElement | null>(ok => {
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => ok(i);
    i.onerror = () => ok(null);
    i.src = sprite;
  });
  g.fillStyle = '#071413';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#4DF0DC';
  g.lineWidth = 6;
  g.strokeRect(40, 40, W - 80, H - 80);
  g.textAlign = 'center';
  const texto = (s: string, y: number, px: number, cor: string) => {
    g.fillStyle = cor;
    g.font = `700 ${px}px Fredoka, Rubik, sans-serif`;
    g.fillText(s, W / 2, y, W - 160);
  };
  texto(title, 180, 68, '#E9FBF8');
  if (img?.width) {
    const k = 480 / Math.max(img.width, img.height);
    g.imageSmoothingEnabled = false;
    g.drawImage(img, (W - img.width * k) / 2, 260 + (480 - img.height * k) / 2, img.width * k, img.height * k);
  }
  if (petName) texto(petName, 810, 44, '#4DF0DC');
  lines.forEach((l, i) => texto(l, 920 + i * 90, 56, '#E9FBF8'));
  texto('Soulmon', H - 100, 48, '#4DF0DC');
  return new Promise((ok, erro) => canvas.toBlob(b => (b ? ok(b) : erro(new Error('toBlob vazio'))), 'image/png'));
}
