import * as ImagePicker from 'expo-image-picker';

export interface PickedAvatar {
  /** uri local para exibição imediata (cache do picker). */
  uri: string;
  /** conteúdo do jpeg em base64 — usado no upload, sem passar pelo filesystem. */
  base64: string;
}

/**
 * Abre a galeria e deixa recortar em 1:1. Devolve a uri local + o conteúdo
 * em base64, ou null se o usuário cancelar.
 *
 * O upload usa o base64 direto do picker: reabrir o arquivo pela uri
 * (expo-file-system) quebra no Expo Go, porque o diretório do app contém
 * `%` literais (`%40user%2Fapp`) que são re-codificados no round-trip da uri
 * e o arquivo "some".
 */
export async function pickAvatarImage(): Promise<PickedAvatar | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
    base64: true,
  });

  const asset = result.assets?.[0];
  if (result.canceled || !asset?.base64) return null;
  return { uri: asset.uri, base64: asset.base64 };
}
