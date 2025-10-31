// src/services/mockApi.js
export const mockUsers = [
  {
    _id: "68fe579e064caf6c2b418d03",
    name: "Latifa Erradi",
    email: "erradilatifa@gmail.com",
    boutique: "ATORESHOP",
    telephone: "0664455566",
    ville: "Casablanca",
    role: "user",
    createdAt: "2025-10-26T17:17:18.785Z"
  },
  {
    _id: "68fe6ecd1042ef14f670950f",
    name: "ma",
    email: "erradi44@gmail.com",
    boutique: "ATORESHOP",
    telephone: "44444444444",
    ville: "Casablanca",
    role: "user",
    createdAt: "2025-10-26T18:56:13.880Z"
  },
  {
    _id: "68fe717b1042ef14f6709513",
    name: "Ahmed",
    email: "ahmeed@gmail.com",
    boutique: "easyshop",
    telephone: "0678526324",
    ville: "Fes",
    role: "user",
    createdAt: "2025-10-26T19:07:39.458Z"
  }
];

export const fetchMockUsers = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        status: "success",
        count: mockUsers.length,
        data: {
          users: mockUsers
        }
      });
    }, 1000);
  });
};