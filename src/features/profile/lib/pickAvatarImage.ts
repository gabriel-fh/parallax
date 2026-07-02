import * as ImagePicker from 'expo-image-picker';
import { File, Paths } from 'expo-file-system';

/**
 * Abre a galeria, deixa recortar em 1:1 e copia a imagem para o diretório
 * de documentos do app (a uri temporária do picker pode expirar).
 * Retorna a uri persistente, ou null se o usuário cancelar.
 */
export async function pickAvatarImage(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  });

  const asset = result.assets?.[0];
  if (result.canceled || !asset) return null;

  try {
    const destination = new File(Paths.document, `avatar-${Date.now()}.jpg`);
    new File(asset.uri).copy(destination);
    return destination.uri;
  } catch {
    // fallback: usa a uri do picker mesmo (pode não sobreviver a reinstalações)
    return asset.uri;
  }
}
