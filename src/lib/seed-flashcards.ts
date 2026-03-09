import 'dotenv/config';
import { db } from './db';
import { decks, cards } from '../db/schema';

const USER_ID = 'user_34IsUYzAdk3MzpGxqdFFwz0ECfS';

export async function seedFlashcards() {
  try {
    console.log('🌱 Starting flashcard seeding...');

    // First deck: English to Portuguese
    const englishToPortugueseDeck = await db.insert(decks).values({
      userId: USER_ID,
      name: 'English to Portuguese',
      description: 'Learn common English words and their Portuguese translations',
    }).returning();

    const englishToPortugueseCards = [
      { front: 'Hello', back: 'Olá' },
      { front: 'Good morning', back: 'Bom dia' },
      { front: 'Good evening', back: 'Boa tarde' },
      { front: 'Good night', back: 'Boa noite' },
      { front: 'Thank you', back: 'Obrigado' },
      { front: 'Please', back: 'Por favor' },
      { front: 'Yes', back: 'Sim' },
      { front: 'No', back: 'Não' },
      { front: 'Water', back: 'Água' },
      { front: 'Food', back: 'Comida' },
      { front: 'House', back: 'Casa' },
      { front: 'Car', back: 'Carro' },
      { front: 'Book', back: 'Livro' },
      { front: 'Friend', back: 'Amigo' },
      { front: 'Love', back: 'Amor' },
    ];

    await db.insert(cards).values(
      englishToPortugueseCards.map(card => ({
        deckId: englishToPortugueseDeck[0].id,
        front: card.front,
        back: card.back,
      }))
    );

    console.log(`✅ Created deck "English to Portuguese" with ${englishToPortugueseCards.length} cards`);

    // Second deck: British History
    const britishHistoryDeck = await db.insert(decks).values({
      userId: USER_ID,
      name: 'British History',
      description: 'Questions and answers about British history',
    }).returning();

    const britishHistoryCards = [
      { front: 'When did the Battle of Hastings take place?', back: '1066' },
      { front: 'Who was the first Tudor monarch?', back: 'Henry VII' },
      { front: 'When did the English Civil War begin?', back: '1642' },
      { front: 'Who was known as the "Iron Lady"?', back: 'Margaret Thatcher' },
      { front: 'When did World War I begin for Britain?', back: '1914' },
      { front: 'Which king was executed during the English Civil War?', back: 'Charles I' },
      { front: 'When did the Great Fire of London occur?', back: '1666' },
      { front: 'Who was the longest-reigning British monarch before Elizabeth II?', back: 'Queen Victoria' },
      { front: 'When did the Battle of Britain take place?', back: '1940' },
      { front: 'Which act united England and Scotland?', back: 'The Act of Union 1707' },
      { front: 'When did the Industrial Revolution begin in Britain?', back: 'Mid-18th century (around 1760)' },
      { front: 'Who was the first Prime Minister of Great Britain?', back: 'Robert Walpole' },
      { front: 'When did the Battle of Waterloo take place?', back: '1815' },
      { front: 'Which dynasty ruled England after the Tudors?', back: 'The Stuarts' },
      { front: 'When did Britain join the European Economic Community (EEC)?', back: '1973' },
    ];

    await db.insert(cards).values(
      britishHistoryCards.map(card => ({
        deckId: britishHistoryDeck[0].id,
        front: card.front,
        back: card.back,
      }))
    );

    console.log(`✅ Created deck "British History" with ${britishHistoryCards.length} cards`);
    console.log('🎉 Flashcard seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding flashcards:', error);
    throw error;
  }
}

// Run seed if file is called directly
if (require.main === module) {
  seedFlashcards()
    .then(() => {
      console.log('Seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}




