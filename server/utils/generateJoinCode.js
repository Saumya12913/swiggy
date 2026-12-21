import crypto from 'crypto';

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const generateJoinCode = (prefix = 'CB') => {
  let code = '';
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i += 1) {
    code += CHARS[bytes[i] % CHARS.length];
  }
  return `${prefix}-${code}`;
};

export const generateId = () => crypto.randomBytes(12).toString('hex');
