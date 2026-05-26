import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const DIET_DATA = {
  hypothyroid: {
    status: "Hypothyroid",
    label: "Underactive Thyroid",
    color: "#f59e0b",
    description: "Your TSH is elevated, indicating an underactive thyroid. Your body needs nutrient support to boost thyroid hormone production.",
    recommended: [
      { name: "Brazil Nuts", reason: "Rich in selenium — supports thyroid enzyme function", category: "Nuts & Seeds" },
      { name: "Seaweed / Nori", reason: "High in iodine — essential for T3/T4 production", category: "Sea Vegetables" },
      { name: "Eggs", reason: "Contain iodine, selenium, and tyrosine", category: "Protein" },
      { name: "Tuna / Sardines", reason: "Selenium-rich, anti-inflammatory omega-3s", category: "Fish" },
      { name: "Pumpkin Seeds", reason: "High in zinc — supports thyroid hormone metabolism", category: "Nuts & Seeds" },
      { name: "Chicken / Turkey", reason: "Tyrosine-rich — building block for thyroid hormones", category: "Protein" },
      { name: "Blueberries", reason: "Antioxidants reduce thyroid inflammation", category: "Fruits" },
      { name: "Oats / Brown Rice", reason: "High fiber aids constipation common in hypothyroidism", category: "Whole Grains" },
      { name: "Avocado", reason: "Healthy fats support hormone balance", category: "Healthy Fats" },
      { name: "Spinach (Cooked)", reason: "Iron supports red blood cell production", category: "Vegetables" }
    ],
    avoid: [
      { name: "Raw Cruciferous Veggies", reason: "Broccoli, cabbage, kale — contain goitrogens that block iodine uptake", category: "Vegetables" },
      { name: "Soy Products", reason: "Tofu, soy milk — interfere with thyroid hormone absorption", category: "Legumes" },
      { name: "Processed Foods", reason: "High sodium disrupts thyroid function", category: "Processed" },
      { name: "Refined Sugars", reason: "Worsens inflammation and weight gain", category: "Sugars" },
      { name: "Gluten", reason: "Wheat, barley — linked to autoimmune thyroid issues (Hashimoto's)", category: "Grains" },
      { name: "Coffee (with meds)", reason: "Reduces absorption of levothyroxine medication", category: "Beverages" },
      { name: "Walnuts", reason: "Contain compounds that inhibit thyroid hormone absorption", category: "Nuts" },
      { name: "Alcohol", reason: "Suppresses thyroid function and worsens fatigue", category: "Beverages" }
    ],
    tips: [
      "Take thyroid medication on an empty stomach, 30-60 min before eating",
      "Cook cruciferous vegetables to reduce goitrogen content",
      "Get selenium (55-200 mcg/day) and zinc (8-11 mg/day) daily",
      "Avoid calcium/iron supplements within 4 hours of thyroid medication"
    ]
  },
  hyperthyroid: {
    status: "Hyperthyroid",
    label: "Overactive Thyroid",
    color: "#ef4444",
    description: "Your TSH is low, indicating an overactive thyroid. Focus on calming thyroid activity and replenishing nutrients lost to an accelerated metabolism.",
    recommended: [
      { name: "Dairy / Fortified Plant Milk", reason: "Replenishes calcium lost due to increased metabolism", category: "Dairy" },
      { name: "Broccoli / Cabbage (Cooked)", reason: "Goitrogenic foods help suppress excess thyroid activity", category: "Vegetables" },
      { name: "Berries & Bell Peppers", reason: "Antioxidants reduce oxidative stress", category: "Fruits" },
      { name: "Cauliflower (Cooked)", reason: "Natural goitrogen — helps slow overactive thyroid", category: "Vegetables" },
      { name: "Brazil Nuts", reason: "Selenium helps convert T4 to T3 at appropriate levels", category: "Nuts & Seeds" },
      { name: "Lean Chicken / Turkey", reason: "High protein combats muscle loss from hyperthyroidism", category: "Protein" },
      { name: "Lentils / Chickpeas", reason: "Iron and protein without iodine burden", category: "Legumes" },
      { name: "Sweet Potatoes", reason: "Complex carbs stabilize energy levels", category: "Vegetables" },
      { name: "Chamomile / Lemon Balm Tea", reason: "Calming herbs may help reduce thyroid stimulation", category: "Beverages" },
      { name: "Olive Oil", reason: "Anti-inflammatory healthy fat supports hormone balance", category: "Healthy Fats" }
    ],
    avoid: [
      { name: "Seaweed / Kelp", reason: "Extremely high iodine worsens hyperthyroidism", category: "Sea Vegetables" },
      { name: "Iodized Salt / Seafood", reason: "Excess iodine stimulates more thyroid hormone production", category: "Condiments" },
      { name: "Caffeine (Coffee / Tea)", reason: "Worsens heart palpitations, anxiety, and tremors", category: "Beverages" },
      { name: "Alcohol", reason: "Interferes with antithyroid medications and worsens symptoms", category: "Beverages" },
      { name: "Spicy Foods", reason: "Can worsen heat intolerance and sweating", category: "Condiments" },
      { name: "Processed / Junk Food", reason: "Inflammatory — worsens autoimmune hyperthyroid (Graves')", category: "Processed" },
      { name: "Energy Drinks", reason: "High iodine + stimulants aggravate symptoms", category: "Beverages" },
      { name: "Excess Vitamin A Supplements", reason: "Can worsen bone loss associated with hyperthyroidism", category: "Supplements" }
    ],
    tips: [
      "Eat high-calorie, nutrient-dense foods to offset rapid metabolism",
      "Take calcium (1000-1200 mg/day) and Vitamin D supplements",
      "Avoid all iodine-heavy foods and supplements strictly",
      "Eat small, frequent meals to maintain stable energy"
    ]
  },
  normal: {
    status: "Normal",
    label: "Healthy Thyroid",
    color: "#10b981",
    description: "Your thyroid levels are within the healthy range. Maintain your thyroid health with a balanced, nutrient-rich diet.",
    recommended: [
      { name: "Salmon / Mackerel", reason: "Omega-3 fatty acids support thyroid hormone production", category: "Fish" },
      { name: "Eggs", reason: "Complete protein with iodine and selenium", category: "Protein" },
      { name: "Leafy Greens (Cooked)", reason: "Iron, magnesium support overall metabolic health", category: "Vegetables" },
      { name: "Whole Grains", reason: "Fiber supports digestive health and steady energy", category: "Grains" },
      { name: "Nuts & Seeds Mix", reason: "Selenium, zinc, and healthy fats for hormone balance", category: "Nuts & Seeds" },
      { name: "Legumes / Beans", reason: "Plant protein with zinc and iron", category: "Legumes" },
      { name: "Colorful Fruits", reason: "Antioxidants protect thyroid cells from oxidative damage", category: "Fruits" },
      { name: "Low-fat Dairy", reason: "Iodine source with calcium and Vitamin D", category: "Dairy" },
      { name: "Lean Meats", reason: "Zinc and tyrosine for thyroid hormone synthesis", category: "Protein" },
      { name: "Olive Oil / Avocado", reason: "Healthy fats support hormone synthesis", category: "Healthy Fats" }
    ],
    avoid: [
      { name: "Excess Processed Foods", reason: "Inflammation disrupts thyroid regulation over time", category: "Processed" },
      { name: "Refined Sugars", reason: "Blood sugar spikes affect thyroid hormone metabolism", category: "Sugars" },
      { name: "Trans Fats", reason: "Block thyroid hormone receptor activity", category: "Fats" },
      { name: "Excess Alcohol", reason: "Suppresses thyroid function with chronic use", category: "Beverages" },
      { name: "Very High Iodine Supplements", reason: "Both deficiency and excess iodine harm thyroid function", category: "Supplements" }
    ],
    tips: [
      "Get regular thyroid screening every 1-2 years",
      "Maintain adequate iodine (150 mcg/day for adults)",
      "Stay hydrated and exercise regularly to support metabolism",
      "Manage stress — cortisol can suppress thyroid function"
    ]
  }
};

function analyzeThyroid(tsh, t3, t4, weight, height, age, gender) {
  let status, severity, details;
  if (tsh > 4.5) {
    status = "hypothyroid";
    severity = tsh > 10 ? "Severe" : tsh > 7 ? "Moderate" : "Mild";
    details = `TSH of ${tsh} mIU/L is above the normal range (0.5–4.5 mIU/L), indicating hypothyroidism.`;
  } else if (tsh < 0.5) {
    status = "hyperthyroid";
    severity = tsh < 0.1 ? "Severe" : "Mild";
    details = `TSH of ${tsh} mIU/L is below the normal range (0.5–4.5 mIU/L), indicating hyperthyroidism.`;
  } else {
    status = "normal";
    severity = "None";
    details = `TSH of ${tsh} mIU/L is within the normal range (0.5–4.5 mIU/L).`;
  }

  let bmi = null, bmiCategory = null;
  if (weight && height) {
    const hm = height / 100;
    bmi = parseFloat((weight / (hm * hm)).toFixed(1));
    if (bmi < 18.5) bmiCategory = "Underweight";
    else if (bmi < 25) bmiCategory = "Normal Weight";
    else if (bmi < 30) bmiCategory = "Overweight";
    else bmiCategory = "Obese";
  }

  let t3Status = "N/A", t4Status = "N/A";
  if (t3) t3Status = t3 < 80 ? "Low" : t3 > 180 ? "High" : "Normal";
  if (t4) t4Status = t4 < 5 ? "Low" : t4 > 12 ? "High" : "Normal";

  return { status, severity, details, bmi, bmiCategory, t3Status, t4Status, tsh, t3, t4, weight, height, age, gender };
}

const server = new Server(
  { name: "thyroid-diet-mcp-server", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "analyze_thyroid",
      description: "Analyzes TSH, T3, T4 hormone levels and returns thyroid status, severity, and BMI calculation.",
      inputSchema: {
        type: "object",
        properties: {
          tsh: { type: "number", description: "TSH level in mIU/L (normal: 0.5–4.5)" },
          t3: { type: "number", description: "T3 level in ng/dL (normal: 80–180)" },
          t4: { type: "number", description: "T4 level in µg/dL (normal: 5–12)" },
          weight: { type: "number", description: "Weight in kg" },
          height: { type: "number", description: "Height in cm" },
          age: { type: "number", description: "Age in years" },
          gender: { type: "string", description: "Gender (male/female/other)" }
        },
        required: ["tsh"]
      }
    },
    {
      name: "get_diet_recommendations",
      description: "Returns personalized diet recommendations, foods to avoid, and lifestyle tips based on thyroid status.",
      inputSchema: {
        type: "object",
        properties: {
          thyroid_status: { type: "string", enum: ["hypothyroid", "hyperthyroid", "normal"], description: "Thyroid condition status" }
        },
        required: ["thyroid_status"]
      }
    }
  ]
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "analyze_thyroid") {
    const { tsh, t3, t4, weight, height, age, gender } = args;
    const result = analyzeThyroid(tsh, t3, t4, weight, height, age, gender);
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  }

  if (name === "get_diet_recommendations") {
    const data = DIET_DATA[args.thyroid_status];
    if (!data) throw new Error(`Unknown thyroid status: ${args.thyroid_status}`);
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }

  throw new Error(`Unknown tool: ${name}`);
});

const transport = new StdioServerTransport();
await server.connect(transport);
