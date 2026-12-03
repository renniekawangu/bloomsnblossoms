// Replace the sample menu items, descriptions and prices with the café's real menu.
export const menuItems = [
  { id: 1, name: 'Classic Cappuccino', category: 'Coffee', description: 'Rich espresso finished with silky steamed milk.', price: 55, image: '/images/products/coffee.svg', tag: 'Guest favourite' },
  { id: 2, name: 'Iced Vanilla Latte', category: 'Coffee', description: 'Chilled espresso, milk and a touch of vanilla.', price: 65, image: '/images/products/iced-coffee.svg' },
  { id: 3, name: 'Fresh Garden Breakfast', category: 'Breakfast', description: 'A relaxed breakfast plate to start the day.', price: 95, image: '/images/products/breakfast.svg', tag: 'Popular' },
  { id: 4, name: 'Blossom Pancakes', category: 'Breakfast', description: 'Fluffy pancakes with seasonal toppings.', price: 85, image: '/images/products/pancakes.svg' },
  { id: 5, name: 'Café Sandwich', category: 'Light bites', description: 'A freshly prepared sandwich with a side salad.', price: 75, image: '/images/products/sandwich.svg' },
  { id: 6, name: 'Garden Salad', category: 'Light bites', description: 'A crisp, colourful mix of fresh ingredients.', price: 80, image: '/images/products/salad.svg' },
  { id: 7, name: 'Slice of Cake', category: 'Desserts', description: 'A little something sweet for your day.', price: 50, image: '/images/products/cake.svg', tag: 'Sweet treat' },
  { id: 8, name: 'Fresh Juice', category: 'Drinks', description: 'A refreshing juice served chilled.', price: 40, image: '/images/products/juice.svg' }
]

export const categories = ['All', 'Coffee', 'Breakfast', 'Light bites', 'Desserts', 'Drinks']

// Use the full international number without +, spaces or punctuation.
// Example Zambia: 2609XXXXXXXX. Replace before publishing.
export const WHATSAPP_NUMBER = '260XXXXXXXXX'
export const CAFE_LOCATION = 'Ndola, Zambia'
export const OPENING_HOURS = 'Add opening hours'
