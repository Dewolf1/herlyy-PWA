interface DayPlan {
  day: string;
  meals: {
    breakfast: string[];
    lunch: string[];
    dinner: string[];
  };
}

const mealOptions = {
  breakfast: [
    ['Oats with berries and nuts', 'Green tea', 'Boiled eggs'],
    ['Ragi dosa with chutney', 'Herbal tea', 'Fresh fruits'],
    ['Moong dal chilla', 'Buttermilk', 'Mixed seeds'],
    ['Poha with vegetables', 'Lemon water', 'Almonds'],
    ['Idli with sambar', 'Green smoothie', 'Walnuts'],
  ],
  lunch: [
    ['Brown rice with dal', 'Mixed vegetable sabzi', 'Cucumber raita'],
    ['Roti with palak paneer', 'Salad', 'Buttermilk'],
    ['Quinoa pulao', 'Grilled chicken/tofu', 'Mint chutney'],
    ['Jowar roti with bhindi', 'Dal tadka', 'Sprout salad'],
    ['Millet khichdi', 'Vegetable curry', 'Curd'],
  ],
  dinner: [
    ['Grilled fish/paneer', 'Steamed vegetables', 'Multigrain roti'],
    ['Vegetable soup', 'Whole wheat pasta', 'Mixed salad'],
    ['Moong dal khichdi', 'Lauki sabzi', 'Curd'],
    ['Tandoori chicken/tofu', 'Brown rice', 'Raita'],
    ['Vegetable stew', 'Appam', 'Green salad'],
  ],
};

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function generateDietPlan(_seed?: Date): DayPlan[] {
  return days.map((day, i) => ({
    day,
    meals: {
      breakfast: mealOptions.breakfast[i % mealOptions.breakfast.length],
      lunch: mealOptions.lunch[i % mealOptions.lunch.length],
      dinner: mealOptions.dinner[i % mealOptions.dinner.length],
    },
  }));
}
