// Test valid inscription ID
const validId = 'a'.repeat(64) + 'i0';
console.log('Valid ID:', validId);
console.log('Length:', validId.length);
console.log('Regex test:', /^[a-f0-9]{64}i[0-9]+$/i.test(validId));
