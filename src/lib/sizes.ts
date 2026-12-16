export const ADULT_SIZES = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL"];

// Chest / length in inches (regular fit). Replace with your supplier's real measurements.
export const sizeChart = {
  regular: [
    ["S", 38, 27], ["M", 40, 28], ["L", 42, 29], ["XL", 44, 30],
    ["2XL", 46, 31], ["3XL", 48, 32], ["4XL", 50, 33], ["5XL", 52, 34],
  ],
  oversized: [
    ["S", 42, 28], ["M", 44, 29], ["L", 46, 30], ["XL", 48, 31],
    ["2XL", 50, 32], ["3XL", 52, 33], ["4XL", 54, 34], ["5XL", 56, 35],
  ],
} as const;
