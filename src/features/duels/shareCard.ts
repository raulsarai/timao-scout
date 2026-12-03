import * as Sharing from 'expo-sharing';
import { RefObject } from 'react';
import { captureRef } from 'react-native-view-shot';

export async function captureAndShareDuelCard(
  viewRef: RefObject<unknown>
): Promise<void> {
  if (!viewRef.current) {
    throw new Error('Card indisponível para captura.');
  }

  const isAvailable = await Sharing.isAvailableAsync();
  if (!isAvailable) {
    throw new Error('Compartilhamento nativo indisponível neste dispositivo.');
  }

  const uri = await captureRef(viewRef as RefObject<never>, {
    format: 'png',
    quality: 1,
    result: 'tmpfile',
  });

  await Sharing.shareAsync(uri, {
    mimeType: 'image/png',
    dialogTitle: 'Compartilhar Duelo — Timão Scout',
  });
}