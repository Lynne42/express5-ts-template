import {
  generateJwtToken,
} from './user-authentication-helpers.js';


describe('generateJwtToken()', () => {
  test('given: a user profile, should: return a JWT token', () => {
    const userProfile = {
      email: 'Jamarcus.Haag44@hotmail.com',
      name: 'Dr. Philip Lindgren',
      password: 'b6d93ffb-8093-4940-bd1f-c9e8020851e4',
    };
    const jwtToken = generateJwtToken(userProfile);

    const actual = jwtToken.startsWith('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9');
    const expected = true;

    expect(actual).toEqual(expected);
  });
});