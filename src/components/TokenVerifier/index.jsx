import React from 'react';
import { useTokenVerification } from '../../hooks/useTokenVerification';

/**
 * Componente invisible que verifica tokens periódicamente
 * Se debe incluir en el layout principal de la aplicación
 */
const TokenVerifier = () => {
  // Verificar token cada 5 minutos
  useTokenVerification(5 * 60 * 1000);

  // Este componente no renderiza nada
  return null;
};

export default TokenVerifier;
