jest.mock('expo-crypto', () => {
  let n = 0;
  return { randomUUID: () => `test-id-${++n}` };
});
