// v1.184.3 (auditoría 19/12, punto 16): textos de perfiles que usan varios componentes, fuera de los .jsx.
import { abreviarPerfil } from '../motor/coloresPerfil.js';
import { nombrePerfil } from '../motor/perfiles.js';

/** "Caño estructural 80×80×2.0" → "80×80"; "Perfil C 80×40×15×1.6" → "C 80×40" (v1.88: el texto lo abrevia el motor). */
export function nombreCorto(perfil) {
  return abreviarPerfil(nombrePerfil(perfil));
}
