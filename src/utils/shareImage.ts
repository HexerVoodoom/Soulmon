import { Directory, Filesystem } from '@capacitor/filesystem';

/** O plugin de share do app só anexa arquivo por file://: grava no cache e devolve a URI. */
export async function blobNoCache(blob: Blob, path: string): Promise<string> {
  const data = await new Promise<string>((ok, erro) => {
    const fr = new FileReader();
    fr.onload = () => ok(String(fr.result).split(',')[1] ?? '');
    fr.onerror = () => erro(fr.error);
    fr.readAsDataURL(blob);
  });
  return (await Filesystem.writeFile({ path, data, directory: Directory.Cache })).uri;
}
