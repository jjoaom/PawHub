import { useEffect, useState } from 'react';
import { buscarFotoAnimal } from './perfilComportamentalApi';

export const useFotoAnimal = (urlFoto?: string | null): string | null => {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!urlFoto) { setSrc(null); return; }
    let objectUrl: string;
    buscarFotoAnimal(urlFoto)
      .then((url) => { objectUrl = url; setSrc(url); })
      .catch(() => setSrc(null));
    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [urlFoto]);

  return src;
};