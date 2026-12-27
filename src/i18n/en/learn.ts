// The Learn tab. Same facts and numbers as src/i18n/ar/learn.ts, written for English readers. Rules: docs/LEARN.md.
import type { Topic } from '../../content/learn'
import type { QuestionWords } from '../ar/learn'
import * as n from './numbers'

const QUESTIONS: Readonly<Record<string, QuestionWords>> = {
  prot: {
    ask: 'How many grams of protein must you eat every day?', answers: ['At least 120 grams', 'There is no single number for everyone', 'The more, the better'],
    head: 'There is no single number for everyone', text: 'Have one of these with most of your meals. No weighing, no counting.', keep: 'Have protein with most meals, and do not count it.',
    labels: ['Eggs', 'Lentils and beans', 'Milk', 'Chicken', 'Tuna'],
    how: ['In 49 studies, training alone added about 1100 grams in 3 months, and extra protein added 300 grams on top. After a certain point, more did not help.', 'Older people may need more than younger ones.'],
  },
  ban: {
    ask: 'Which food must you eat before a workout?', answers: ['Bananas', 'Oats', 'Nothing special'],
    head: 'No food is a must', text: 'All of these give you energy. Eat what you like and what you have.', keep: 'No food is a must. Eat different things.',
    labels: ['Banana', 'Dates', 'Potatoes', 'Bread'], how: ['Bananas are good food, but others give you the same energy. We found no study showing that one food makes the difference for your muscles.'],
  },
  miss: {
    ask: 'You did not eat well today. What happens to your muscles?', answers: ['I lose some of them', 'Nothing worth mentioning'],
    head: 'Nothing worth mentioning', text: 'Muscle is built over weeks, and one day does not tear it down. Eat as usual tomorrow.', keep: 'One day with little food does not tear down your muscles.', caption: 'One day out of seven',
    how: ['In 8 studies, people went without food for many hours every day while they trained, and most of them kept their muscles.', 'We found no study about just one day, so we do not say that we are fully sure.'],
  },
  little: {
    ask: 'Someone trains but eats little. What happens?', answers: ['They gain nothing', 'They get stronger, but muscles grow slowly', 'No difference from anyone else'],
    head: 'They get stronger, but muscles grow slowly', text: 'Keep training, and eat what you can. Beans, lentils and eggs are enough.', keep: 'People who eat little get stronger too, but their muscles grow more slowly.',
    warn: 'Losing weight and always tired? You may be eating less than you need.', labels: ['Strength', 'Muscle'], values: ['Goes up', 'Slowly'],
    how: ['Researchers collected studies about people who ate less than they needed while they trained. Strength showed no clear difference, but their muscles grew less. Those who ate far too little hardly grew any muscle.', 'If you stay tired for weeks, or your periods stop, see a doctor.'],
  },
  full: {
    ask: 'Does eating past fullness grow muscles faster?', answers: ['Yes', 'No, most of it becomes fat'],
    head: 'No, most of it becomes fat', text: 'Eat until you are full, then stop. If you are thin, add a small meal.', keep: 'Food past fullness mostly becomes fat.',
    labels: ['Fat', 'Muscle'], values: ['Grew more', 'No clear difference'], caption: 'People who ate more than others with the same training',
    how: ['17 people trained for 8 weeks. Those who ate more gained more fat, with no clear difference in muscle. But their bench press went up more than the others.', 'That is a small number, and a bigger study may change this result.'],
  },
  fear: {
    ask: 'You heard that spinach has something harmful in it. What do you do?', answers: ['I stop eating it', 'I eat it as usual'],
    head: 'Eat it as usual', text: 'Almost every food has something in it that sounds scary. In normal amounts, the good in it is bigger.', keep: 'Do not drop a good food because of scary news.',
    caption: 'Two researchers took 50 ingredients from a cookbook. 40 of them had studies about cancer: raising it or lowering it.',
    how: ['When they put the studies together, most of that effect became small or went away.', 'It is different if you have an allergy or kidney stones, or if your doctor told you to avoid a food. And dry red kidney beans must be soaked, then boiled for half an hour before you eat them.'],
  },
  bread: {
    ask: 'Do bread and rice hurt people who train?', answers: ['Yes, better to drop them', 'No, they are normal food'],
    head: 'No, they are normal food', text: 'They give you energy to train. Whole wheat bread is better for you than white.', keep: 'Bread and rice are normal food. No need to drop them.', labels: ['Bread', 'Rice and lentils', 'Potatoes'],
    how: ['The World Health Organization suggests that most carbs come from whole grains, vegetables, fruit and beans.', 'Did companies get involved in food advice? Yes. In 1991 the US pulled back its food pyramid after pressure from meat and dairy producers. People also say the US added bread to the pyramid to sell its wheat, and we found no document that confirms it.'],
  },
  morn: {
    ask: 'Do you have to eat breakfast every morning?', answers: ['Yes, it is the most important meal', 'No, as you like'],
    head: 'No, as you like', text: 'Eat breakfast if you are hungry. If you are not, wait until you are.', keep: 'Breakfast is a choice, not a must.', warn: 'Taking medicine for diabetes? Ask your doctor before you skip any meal.',
    labels: ['With breakfast', 'Without breakfast'], values: ['Same weight', 'Same weight'], caption: '10 studies, the longest 12 weeks',
    how: ['In 10 studies, people with and without breakfast had no difference worth mentioning in weight or fat.', 'Another review found that people without breakfast weighed about half a kilo less. That is a small difference.'],
  },
  ram: {
    ask: 'Athletes fasted in Ramadan. What happened to their muscles?', answers: ['They lost a lot', 'They stayed almost the same'],
    head: 'They stayed almost the same', text: 'Go lighter if you train while fasting, or train after iftar.', keep: 'Fasting mostly does not tear down muscles.', warn: 'If you feel dizzy, stop. Diabetes or another illness? Ask your doctor before you fast.',
    labels: ['Fasting', 'Iftar', 'Suhoor'], how: ['Researchers collected studies about athletes who fasted in Ramadan. On average they lost no muscle, and their weight and fat went down a little. Most of these studies are small.'],
  },
  pow: {
    ask: 'What grows a muscle more?', answers: ['Training', 'Extra protein', 'Both the same'],
    head: 'Training, by far', text: 'Protein powder is dried food. It helps when you have no time to eat, and you do not have to buy it.', keep: 'Training is what matters. Powder is a choice.',
    labels: ['From training', 'From extra protein'], values: ['1100 grams', '300'], caption: 'What people gained in about 3 months',
    how: ['This is the average of 49 studies with 1863 people. One of the researchers got money from the American dairy council, and the benefit was still small.', 'In 2025 an American magazine tested 23 products, and more than two thirds had lead above the limit the magazine set itself, which is a strict one. If you buy one, pick a product that an independent lab tested.'],
  },
  creat: {
    ask: 'Do you need creatine to get stronger?', answers: ['Yes, it is a must', 'No, it is a small extra'],
    head: 'No, it is a small extra', text: 'The bench press went up by 1.4 kilos on average. You get stronger without it too.', keep: 'You get stronger without creatine.', warn: 'Kidney disease? Ask your doctor before you take it.',
    values: ['1.4 kilos'], caption: 'More on the bench press because of creatine',
    how: ['This is the average of 69 studies that compared people who trained with creatine and people who only trained. In the squat it was 5.6 kilos. There are few studies with women.', 'Your body makes about half of what it needs. And a dose of 5 grams is what you find in a kilo of raw meat or more, so do not try to get it from food.', 'The studies found no clear harm for healthy people. But one author of the kidney review got money from a company that makes creatine.'],
  },
  pills: {
    ask: 'Should you take pills that make you hungry to gain weight?', answers: ['Yes, they are like vitamins', 'No, unless a doctor gives them'],
    head: 'No, unless a doctor gives them', text: 'Some contain cortisone. Your weight goes up, but your muscles and bones get weaker.', keep: 'No appetite pills without a doctor.', warn: 'Taking them now? Do not stop suddenly, that can be dangerous. Ask a doctor or a pharmacist.',
    labels: ['Appetite pills'], how: ['Two of their names are dexamethasone, which is a cortisone, and cyproheptadine, an allergy medicine that makes you sleepy.', 'When someone takes cortisone for a long time, the body may stop making its own. That is why stopping suddenly is dangerous.'],
  },
  study: {
    ask: 'A food company took part in a study. What do you expect?', answers: ['The result mostly suits the company', 'That changes nothing'],
    head: 'The result mostly suits the company', text: 'Always ask who paid. And trust what many studies agree on, not just one.', keep: 'Ask who paid for the study.',
    labels: ['Food companies took part', 'They did not'], caption: 'How many studies out of 10 suited the companies',
    how: ['Researchers looked at 1461 studies from 2018 in the 10 best known nutrition journals. When companies took part, 55.6% of the results suited them. When they did not, it was 9.7%.', 'This does not mean that all their studies are false. Companies may pick questions that they know will help them.'],
  },
  grow: {
    ask: 'When does a muscle grow?', answers: ['During the workout', 'While you rest afterwards'],
    head: 'While you rest afterwards', text: 'Training gives the signal. Then your body builds the muscle from food and sleep.', keep: 'Muscles grow while you rest.',
    how: ['Researchers measured the building in the muscles of 8 people after one workout. It was still higher than usual two days later. That is why your schedule leaves a rest before you train the same muscle again.'],
  },
  sore: {
    ask: 'You trained yesterday and nothing hurts. What does it mean?', answers: ['I did not train enough', 'It means nothing'],
    head: 'It means nothing', text: 'Muscles grow without pain too. The sign that it works is that your weights go up.', keep: 'Pain is no proof of a good workout.',
    how: ['Training that harmed the muscle less gave almost the same result. And strong pain mostly means that you did more than you are used to.'],
  },
  abs: {
    ask: 'Do ab exercises take away belly fat?', answers: ['Yes', 'No, they only make the abs stronger'],
    head: 'No, they only make the abs stronger', text: 'Your body takes fat from everywhere, and you do not choose where.', keep: 'No exercise burns fat in one place.',
    labels: ['Trained arm', 'Resting arm'], values: ['Same fat', 'Same fat'],
    how: ['In 13 studies with 1158 people, they trained one arm or leg and left the other. The trained side did not lose more fat than the other.', 'A small study with 16 women found the opposite, but the bigger studies did not confirm it.'],
  },
  each: {
    ask: 'Hundreds of people trained in the same way. Do they get similar results?', answers: ['Yes, more or less', 'No, very different ones'],
    head: 'No, very different ones', text: 'Compare yourself with yourself a month ago, not with your friend.', keep: 'Compare yourself with yourself.',
    labels: ['Least', 'Most'], values: ['No growth', '59%'], caption: 'How much the arm grew after the same training',
    how: ['585 people trained one arm for 12 weeks. Part of the difference may come from the measuring itself, and the researchers do not know exactly how much.', 'A friend\'s result does not mean that your training is wrong.'],
  },
  once: {
    ask: 'You have only one day a week. Is it worth it?', answers: ['No, I gain nothing', 'Yes, I get stronger'],
    head: 'Yes, you get stronger', text: 'Train your whole body on that day. And if you can do two days, that is better.', keep: 'One day a week is better than nothing.',
    values: ['30 to 50%'], caption: 'More strength in the first year, with one workout a week',
    how: ['Researchers followed the records of 14,690 people who trained once a week. They got about 30 to 50% stronger in the first year, then it became very slow.', 'The numbers come from one gym company, and some of the researchers have ties to it. And the World Health Organization suggests at least two days.'],
  },
  brk: {
    ask: 'You stopped for 3 weeks and came back. What happens?', answers: ['I start from zero', 'I get it back fast'],
    head: 'You get it back fast', text: 'Start a little lighter, and you are back at your weight in a short time.', keep: 'A few weeks off do not take you back to zero.',
    labels: ['Took a break', 'Did not stop'], values: ['Same result', 'Same result'], caption: 'After they started training again',
    how: ['In one study, people stopped for 3 weeks, came back, and ended with the same result as those who did not stop. In another they stopped for 10 weeks. Their muscles lost more size than strength, and both came back fast.', 'They were all new to training, and there were few of them: 15 and then 42 people.'],
  },
  body: {
    ask: 'You have a workout today and your body is tired. What do you do?', answers: ['I train as usual, no matter what', 'I go lighter, or wait until tomorrow'],
    head: 'Go lighter, or wait until tomorrow', text: 'Start with the warm-up. If you feel better, go on. If you do not, rest.', keep: 'If your body is tired, go lighter or wait.',
    how: ['This is common and sensible advice, and we found no study that proves it by itself.', 'What you feel is useful but not always right: you may feel lazy and wake up after the warm-up, or feel no hunger after a hard workout while your body needs food.'],
  },
  warm: {
    ask: 'What is the best start before lifting weights?', answers: ['Long stretching', 'Walking, then a light weight', 'The heavy weight right away'],
    head: 'Walking, then a light weight', text: 'Walk for 5 minutes, then do the first exercise with a light weight before your real one.', keep: 'Start with walking, then a light weight.', warn: 'Long stretching before weights makes you a little weaker. Leave it for after the workout.',
    labels: ['Better after a warm-up'], caption: 'Out of every 10 measurements in 32 studies, about 8 got better',
    how: ['In 32 studies about warming up, people did better after it in 79% of the measurements.', 'People who stretched each muscle for more than a minute before training lost 4% to 7.5% of their strength. Short stretching has a small effect.', 'Does it prevent injuries when you lift weights? Coaches suggest it for this, and we found no study that proves it.'],
  },
}
const TOPIC_NAMES: Readonly<Record<Topic, string>> = { food: 'Food', supplements: 'Supplements', muscles: 'Muscles', rest: 'Rest' }
const fresh = (count: number): string => (count === 1 ? '1 new question' : `${count} new questions`)
export const LEARN = {
  questions: QUESTIONS, topics: TOPIC_NAMES, title: 'Learn',
  rounds: (done: number, all: number) => `You finished ${done} of ${all} rounds`, roundOf: (at: number, all: number) => `Round ${at} of ${all}`,
  first: 'What do you know about your body and your food?', firstLine: 'Pick your answer first, then see the right one and why.', newOnes: (count: number) => `${fresh(count)}, different from the ones you answered.`,
  all: 'You finished every round', allRight: 'You answered every question. Do them again any time.', someWrong: 'Some questions are left that you did not know. Try them again.',
  start: (round: number) => `Start round ${round}`, mistakes: 'Go over these questions', again: 'Do them again', orTopic: 'Or pick a topic',
  count: (done: number, all: number) => (done ? `Answered ${done} of ${all}` : n.questions(all)), answered: 'Answered',
  turn: 'Your turn. Pick an answer:', unsure: 'I don\'t know', pickFirst: 'Pick an answer first', check: 'This is my answer', questionOf: (at: number, all: number) => `Question ${at} of ${all}`,
  verdict: { right: 'Your answer is right', wrong: 'Your answer is not right', unsure: 'This is the answer' }, picked: (x: string) => `You picked: ${x}`,
  how: 'How do we know?', sure: ['', 'Common advice, not proven', 'We think so, but there are few studies', 'We are quite sure of this'], sources: 'Sources', drawn: 'Only a drawing',
  next: 'Next question', summary: 'See the summary', got: 'Got it', enough: 'Enough for now', finished: (round: number, all: number) => `You finished round ${round} of ${all}`, finishedAll: 'You finished every round!', reviewed: 'You went over them',
  nextRound: (round: number, count: number) => `Round ${round}: ${fresh(count)}`, of10: (count: number) => `${count} out of 10`,
}
