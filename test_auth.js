const axios = require('axios');

const baseURL = 'http://localhost:5000';

async function testRegistration() {
    console.log('Testing registration...');
    try {
        const response = await axios.post(`${baseURL}/api/auth/register`, {
            name: 'testuser',
            email: 'test@example.com',
            password: 'testpass123',
            phone: '1234567890'
        });
        console.log('Registration success:', response.data);
    } catch (error) {
        console.log('Registration error:', error.response?.data || error.message);
    }
}

async function testLogin() {
    console.log('\nTesting login...');
    try {
        const response = await axios.post(`${baseURL}/api/auth/login`, {
            email: 'test@example.com',
            password: 'testpass123'
        });
        console.log('Login success:', response.data);
    } catch (error) {
        console.log('Login error:', error.response?.data || error.message);
    }
}

async function runTests() {
    await testRegistration();
    await testLogin();
}

runTests().catch(console.error);
