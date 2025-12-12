// hash_generator.js
const bcrypt = require('bcrypt');

const plainPassword = 'admin'; // Mật khẩu bạn muốn sử dụng
const saltRounds = 10;         // Chi phí (cost factor) tương đương với mã cũ

bcrypt.hash(plainPassword, saltRounds)
  .then(hash => {
    console.log('✅ Hash mới cho mật khẩu "admin" là:');
    console.log(hash);
  })
  .catch(err => console.error(err));