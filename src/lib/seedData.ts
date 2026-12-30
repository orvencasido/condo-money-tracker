import type { ToPayItem, WeekSheet, WeeklyExpense } from './types';

export const SEED_TO_PAY_ITEMS: ToPayItem[] = [
  {
    "id": "22a96716-01b7-59e2-b01e-70a6a308da7d",
    "name": "RENT",
    "amount": null,
    "due_date": "2027-01-05",
    "is_paid": false,
    "date_paid": null
  },
  {
    "id": "20ae7a58-5f86-5c20-8e7c-b111cd076ccc",
    "name": "Water",
    "amount": null,
    "due_date": "2027-01-10",
    "is_paid": false,
    "date_paid": null
  },
  {
    "id": "9e4c3c28-3b1a-599c-a7aa-b017e3398616",
    "name": "Meralco",
    "amount": null,
    "due_date": "2027-01-10",
    "is_paid": false,
    "date_paid": null
  }
];

export const SEED_WEEKS: WeekSheet[] = [
  {
    "id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Week 1",
    "sort_order": 1
  },
  {
    "id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Week 2",
    "sort_order": 2
  },
  {
    "id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Week 3",
    "sort_order": 3
  },
  {
    "id": "02e89ad8-72f8-54bb-a570-e436da65d1a2",
    "name": "Week 4",
    "sort_order": 4
  }
];

export const SEED_WEEKLY_EXPENSES: WeeklyExpense[] = [
  {
    "id": "79a597e0-fa68-510e-900f-612502615bde",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Rent",
    "amount": 20000.0,
    "paid_by": "Adrianne & Orven",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-01",
    "date_label": null
  },
  {
    "id": "f76719d0-c5c5-5027-8288-83d549af278c",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Robinsons Appliance",
    "amount": 3262.0,
    "paid_by": "Adrianne & Orven",
    "mode_of_payment": "Metrobank",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "5fa0a8d3-5a48-5218-b3b7-da05f83578ab",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "DIY Things",
    "amount": 1289.0,
    "paid_by": "Adrianne & Orven",
    "mode_of_payment": "Metrobank",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "59f67c30-b588-598b-94c8-bf291e07295a",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Grocery",
    "amount": 995.51,
    "paid_by": "Adrianne",
    "mode_of_payment": "Metrobank",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "bfdb9dc9-11ed-587d-9405-3a777296a79a",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "DIY",
    "amount": 658.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "Metrobank",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "493ac7dc-d3c7-52ed-9726-4ad5bc092c4d",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Miniso Perfume",
    "amount": 299.0,
    "paid_by": "Adrianne & Orven",
    "mode_of_payment": "Metrobank",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "dd200b38-0a97-59e2-ba49-ace4a4898bae",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Grocery",
    "amount": 1132.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "Metrobank",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "25db03a8-1e54-5576-8657-4487d0d9c9b1",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Japan Home",
    "amount": 440.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "Metrobank",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "4b41b390-6259-5fd2-9bae-69032197667b",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Diy Broom",
    "amount": 219.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "Metrobank",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "0c051915-d112-51d6-8d6a-0dbc05fdccb9",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Dinner Landmark",
    "amount": 1475.0,
    "paid_by": "Orven",
    "mode_of_payment": "GCash",
    "expense_date": null,
    "date_label": "December 7-13"
  },
  {
    "id": "956e8fa0-f909-5abb-877a-951b8950f547",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Water",
    "amount": 300.0,
    "paid_by": "Orven",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "b126c234-40c8-5e43-b5c4-439270115684",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Rice",
    "amount": 180.0,
    "paid_by": "Orven",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "18d38cf2-aa79-5b63-807d-c292e9d7de5e",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Laundry",
    "amount": 350.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "24fa5f36-c7ba-516c-8f91-2fe9b70d7852",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Sushi",
    "amount": 150.0,
    "paid_by": "Orven",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "884ec000-5682-52bb-8171-268291e1393b",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Mcdo",
    "amount": 600.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "cf39101f-4e46-58e1-a376-364244efa2d2",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "PLDT WIFI",
    "amount": 1500.0,
    "paid_by": "Orven",
    "mode_of_payment": "BPI",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "339eca0a-d087-5943-a86b-3269378595a4",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Minute Burger",
    "amount": 205.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "b4eee434-016d-55b9-84b6-d562c519ea18",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "BFF Fries",
    "amount": 150.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "Cash",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "e60acd74-65b7-56b0-896b-3c33b97b4d5a",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Chocolate ni BB Orbs",
    "amount": 452.0,
    "paid_by": "Orven",
    "mode_of_payment": "Cash",
    "expense_date": null,
    "date_label": "December 7-13"
  },
  {
    "id": "64d8294a-6f5b-573c-89b5-72f676e17eae",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Landmark Grocery",
    "amount": 182.75,
    "paid_by": "Adrianne",
    "mode_of_payment": "Maribank",
    "expense_date": "2026-12-13",
    "date_label": null
  },
  {
    "id": "56cd6752-632b-5e2e-9ed9-15d6d1b0d8de",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Savemore",
    "amount": 128.58,
    "paid_by": "Adrianne",
    "mode_of_payment": "Maribank",
    "expense_date": "2026-12-12",
    "date_label": null
  },
  {
    "id": "1fd95afb-201e-53b5-8153-2b6b7c1236b9",
    "week_id": "90136f8c-a9ff-5bfc-9bf6-a6899bedd284",
    "name": "Hanger Tiktok",
    "amount": 198.74,
    "paid_by": "Adrianne",
    "mode_of_payment": "Maribank",
    "expense_date": "2026-12-05",
    "date_label": null
  },
  {
    "id": "90c583fe-ae65-541e-9254-74ff1d4cb44c",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Mcdo",
    "amount": 300.0,
    "paid_by": "Orven",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-14",
    "date_label": null
  },
  {
    "id": "31b681fa-bc64-5bb6-9365-565693b6d66f",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Dinner Ulam",
    "amount": 190.0,
    "paid_by": "Orven",
    "mode_of_payment": "Cash",
    "expense_date": "2026-12-14",
    "date_label": null
  },
  {
    "id": "18852488-523a-5276-b8c2-9602634bdc44",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Tubig & Rice",
    "amount": 150.0,
    "paid_by": "Orven",
    "mode_of_payment": "Cash",
    "expense_date": "2026-12-14",
    "date_label": null
  },
  {
    "id": "496ea0e9-b529-5531-bfb6-c42b47805a89",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Lawson",
    "amount": 230.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-15",
    "date_label": null
  },
  {
    "id": "595d3dfa-6cea-5c01-873a-4dc1d5c9f74e",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Minute Burger",
    "amount": 212.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-15",
    "date_label": null
  },
  {
    "id": "b2ca8a24-daa3-5d38-a1ad-e9950555dab9",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Dinner Ian",
    "amount": 85.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-16",
    "date_label": null
  },
  {
    "id": "04c9d271-41db-5ee2-8bf7-24bf719c18eb",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Dinner Orven",
    "amount": 105.0,
    "paid_by": "Orven",
    "mode_of_payment": "Cash",
    "expense_date": "2026-12-16",
    "date_label": null
  },
  {
    "id": "ce85a3cc-9048-57af-bb35-4e627864ffdc",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Minute Burger & Tortillios",
    "amount": 147.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-16",
    "date_label": null
  },
  {
    "id": "0cc1430f-df81-525e-95e6-c735b2bc50dc",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Noodles",
    "amount": 52.0,
    "paid_by": "Orven",
    "mode_of_payment": "Cash",
    "expense_date": "2026-12-16",
    "date_label": null
  },
  {
    "id": "6e36997d-bf2c-56f4-9910-6f82a37bafeb",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Lawson Lunch",
    "amount": 250.0,
    "paid_by": "Orven",
    "mode_of_payment": null,
    "expense_date": "2026-12-17",
    "date_label": null
  },
  {
    "id": "a7540ceb-63cf-5bd5-9de3-c24ce811845d",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Ribshack",
    "amount": 198.0,
    "paid_by": "Orven",
    "mode_of_payment": null,
    "expense_date": "2026-12-17",
    "date_label": null
  },
  {
    "id": "d6401b9e-532a-5c4f-8565-10bbcc31e62a",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Dunkin",
    "amount": 110.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-17",
    "date_label": null
  },
  {
    "id": "30787910-f448-527c-9bff-3e68626e7b8c",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Ribshack",
    "amount": 198.0,
    "paid_by": "Orven",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-18",
    "date_label": null
  },
  {
    "id": "6e4cae99-4b72-5992-a23b-78f9f19c4462",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Dunkin",
    "amount": 55.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-18",
    "date_label": null
  },
  {
    "id": "735481db-acaa-5968-9598-e450d6066d99",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Tubig & Noodles",
    "amount": 176.0,
    "paid_by": "Orven",
    "mode_of_payment": "Cash",
    "expense_date": "2026-12-18",
    "date_label": null
  },
  {
    "id": "3ae2bb9e-a653-51c0-b5cd-52f3ef565f2f",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Jollibee",
    "amount": 220.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-19",
    "date_label": null
  },
  {
    "id": "f85f4c93-f707-59bd-b8c3-a1b5ee62e280",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Mcdo",
    "amount": 290.0,
    "paid_by": "Orven",
    "mode_of_payment": null,
    "expense_date": "2026-12-19",
    "date_label": null
  },
  {
    "id": "9cb6ba7f-3d82-509c-9b5a-89257127b89d",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Necessities",
    "amount": 630.0,
    "paid_by": "Orven",
    "mode_of_payment": null,
    "expense_date": "2026-12-19",
    "date_label": null
  },
  {
    "id": "f7d2a6ea-ad76-55d6-b2b8-a942d406333d",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "stuffed toy tosRus",
    "amount": 400.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-19",
    "date_label": null
  },
  {
    "id": "30a73116-82fd-5624-af99-ac6bf4dacfeb",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "X11",
    "amount": 625.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-20",
    "date_label": null
  },
  {
    "id": "a3898e3f-a56c-59ed-b752-b4771cb955ff",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Grocery",
    "amount": 1060.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "Maribank",
    "expense_date": "2026-12-20",
    "date_label": null
  },
  {
    "id": "10b5ad25-4ff0-56fd-b307-a5f84d936af4",
    "week_id": "863fc4f4-a470-5bd9-b6b2-d868f2dc2af0",
    "name": "Chooks to go",
    "amount": 224.0,
    "paid_by": null,
    "mode_of_payment": null,
    "expense_date": null,
    "date_label": null
  },
  {
    "id": "346c1945-342c-5270-a6a6-3f635e3e7db9",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Bigas",
    "amount": 290.0,
    "paid_by": "Orven",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-21",
    "date_label": null
  },
  {
    "id": "d76ce437-d848-5615-92d1-8555398df935",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Sinigang",
    "amount": 200.0,
    "paid_by": "Orven",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-21",
    "date_label": null
  },
  {
    "id": "8f5e0094-ef1d-5a79-9faf-590afe7f3313",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Water",
    "amount": 100.0,
    "paid_by": "Orven",
    "mode_of_payment": "Cash",
    "expense_date": "2026-12-21",
    "date_label": null
  },
  {
    "id": "99a5dd5e-8d1a-5494-a051-cd16ba3f1a84",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Detergent",
    "amount": 50.0,
    "paid_by": "Orven",
    "mode_of_payment": "Cash",
    "expense_date": "2026-12-21",
    "date_label": null
  },
  {
    "id": "46d709d6-c343-5cad-b6e2-a950d866e2ee",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Biogesic",
    "amount": 56.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-22",
    "date_label": null
  },
  {
    "id": "5e199610-01ba-5231-a66d-86a50de444a5",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Blueberrysoda",
    "amount": 45.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-22",
    "date_label": null
  },
  {
    "id": "506ed394-4ffd-52ed-8786-d837c00e9b98",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Shopee",
    "amount": 345.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "Maribank",
    "expense_date": "2026-12-22",
    "date_label": null
  },
  {
    "id": "df1208cb-8b96-5e4f-86cd-e3b4ec0f7053",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Samgyup set",
    "amount": 169.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-23",
    "date_label": null
  },
  {
    "id": "09816112-1e1f-5dc8-8600-cf0fc0f5ca00",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Dunkin",
    "amount": 80.0,
    "paid_by": "Orven",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-23",
    "date_label": null
  },
  {
    "id": "18ffd54d-ff52-5da5-87a2-343c88db434c",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "chichirya",
    "amount": 35.0,
    "paid_by": "Orven",
    "mode_of_payment": "Cash",
    "expense_date": "2026-12-23",
    "date_label": null
  },
  {
    "id": "09b8493b-cc28-531f-8ad7-b9a5d5a4410e",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Jollibee",
    "amount": 1020.0,
    "paid_by": "Orven",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-24",
    "date_label": null
  },
  {
    "id": "418c3232-cab4-5d8e-b55e-554ba2b5d551",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Coke",
    "amount": 90.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-24",
    "date_label": null
  },
  {
    "id": "4e1b0451-d4b2-5a59-bc9c-e81d6e8479dd",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Chilis",
    "amount": 920.0,
    "paid_by": "Orven",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-25",
    "date_label": null
  },
  {
    "id": "d8be16c9-a4b8-56df-af4b-5894c06a6ad8",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Colorist",
    "amount": 426.2,
    "paid_by": "Adrianne",
    "mode_of_payment": "Maribank",
    "expense_date": "2026-12-25",
    "date_label": null
  },
  {
    "id": "245c9712-4600-5f65-8f39-c7242aaf64e6",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Bench",
    "amount": 306.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "Maribank",
    "expense_date": "2026-12-25",
    "date_label": null
  },
  {
    "id": "b4b261df-6010-50fa-9673-b10ab494207f",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Japan Home Center",
    "amount": 118.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "Maribank",
    "expense_date": "2026-12-25",
    "date_label": null
  },
  {
    "id": "eb0fcf3f-9f5a-5427-81b0-568efc950418",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "kkv",
    "amount": 141.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "Maribank",
    "expense_date": "2026-12-25",
    "date_label": null
  },
  {
    "id": "95e1fe52-6b76-59d4-a921-7fc157cd7a3d",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Pickup",
    "amount": 90.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "Maribank",
    "expense_date": "2026-12-26",
    "date_label": null
  },
  {
    "id": "7370ebda-42da-590b-90a7-6ba541dfb360",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Kkv gift kay ate aubz",
    "amount": 705.3,
    "paid_by": "Adrianne",
    "mode_of_payment": "Maribank",
    "expense_date": "2026-12-26",
    "date_label": null
  },
  {
    "id": "86a5cd60-a616-5048-b033-a3748fa41139",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "tiktok tissue",
    "amount": 215.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "Maribank",
    "expense_date": "2026-12-27",
    "date_label": null
  },
  {
    "id": "e457b428-fa93-5c59-958d-a340b2e0672b",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Colorist",
    "amount": 324.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "Maribank",
    "expense_date": "2026-12-27",
    "date_label": null
  },
  {
    "id": "9a88b332-2381-54db-b489-2fe087e3859f",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "tiktok Eye lash Curler",
    "amount": 113.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "Maribank",
    "expense_date": "2026-12-27",
    "date_label": null
  },
  {
    "id": "7464b5ed-b701-5387-8f7f-938aad7464d8",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Laundry",
    "amount": 204.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-26",
    "date_label": null
  },
  {
    "id": "02f73b3c-92b7-534a-85ad-3dc4222278e4",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Gringo Ambag",
    "amount": 2000.0,
    "paid_by": "Orven",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-26",
    "date_label": null
  },
  {
    "id": "4ea6a0be-c3b2-5d9c-9567-419c00bc8796",
    "week_id": "6ab295fb-9c04-5c7e-9b14-5834bc9ab364",
    "name": "Grab",
    "amount": 115.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "Cash",
    "expense_date": "2026-12-27",
    "date_label": null
  },
  {
    "id": "9535e791-fb57-5637-bb00-2629c5f4f661",
    "week_id": "02e89ad8-72f8-54bb-a570-e436da65d1a2",
    "name": "Lawson",
    "amount": 103.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-28",
    "date_label": null
  },
  {
    "id": "061b2472-580f-5907-a85c-9e2909a6276d",
    "week_id": "02e89ad8-72f8-54bb-a570-e436da65d1a2",
    "name": "Ribshack",
    "amount": 198.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-28",
    "date_label": null
  },
  {
    "id": "c8fb160d-720f-5af6-bc08-ef7751f1cf01",
    "week_id": "02e89ad8-72f8-54bb-a570-e436da65d1a2",
    "name": "Samgyup set",
    "amount": 169.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-29",
    "date_label": null
  },
  {
    "id": "89b40542-1a6b-5bcf-9d8b-8fb5c37822aa",
    "week_id": "02e89ad8-72f8-54bb-a570-e436da65d1a2",
    "name": "Lawson Coffee",
    "amount": 100.0,
    "paid_by": "Adrianne",
    "mode_of_payment": "GCash",
    "expense_date": "2026-12-29",
    "date_label": null
  },
  {
    "id": "3a2dd39b-181f-5cbc-9e1d-b6deadf800f2",
    "week_id": "02e89ad8-72f8-54bb-a570-e436da65d1a2",
    "name": "Tubig",
    "amount": 50.0,
    "paid_by": "Orven",
    "mode_of_payment": "Cash",
    "expense_date": "2026-12-30",
    "date_label": null
  }
];
