import bcrypt from 'bcrypt';
bcrypt.hash('Password123!', 10).then(hash => console.log('Hash generado:', hash));