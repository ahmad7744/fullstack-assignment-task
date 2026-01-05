/**
 * User type definition
 */
export interface User {
  id: number;
  name: string;
  email: string;
}

/**
 * Mock user database
 * In a real application, this would be replaced with actual database calls
 */
export const mockUsers: Record<number, User> = {
  1: { id: 1, name: "John Doe", email: "john@example.com" },
  2: { id: 2, name: "Jane Smith", email: "jane@example.com" },
  3: { id: 3, name: "Alice Johnson", email: "alice@example.com" },
  4: { id: 4, name: "Bob Williams", email: "bob@example.com" },
  5: { id: 5, name: "Charlie Brown", email: "charlie@example.com" },
  6: { id: 6, name: "Diana Ross", email: "diana@example.com" },
  7: { id: 7, name: "Edward Norton", email: "edward@example.com" },
  8: { id: 8, name: "Fiona Apple", email: "fiona@example.com" },
  9: { id: 9, name: "George Lucas", email: "george@example.com" },
  10: { id: 10, name: "Helen Troy", email: "helen@example.com" },
};

/**
 * Simulates a database call with artificial delay
 * @param id - User ID to fetch
 * @returns Promise resolving to User or null if not found
 */
export async function fetchUserFromDatabase(id: number): Promise<User | null> {
  // Simulate 200ms database latency
  await new Promise((resolve) => setTimeout(resolve, 200));
  
  return mockUsers[id] ?? null;
}
