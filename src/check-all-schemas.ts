import 'dotenv/config'
import { drizzle } from 'drizzle-orm/neon-http'

const db = drizzle(process.env.DATABASE_URL!)

async function checkAllSchemas() {
  try {
    console.log('🔍 Проверяю все схемы в базе данных...')
    
    // Проверяем все схемы
    const schemas = await db.execute(`
      SELECT schema_name 
      FROM information_schema.schemata 
      WHERE schema_name NOT IN ('information_schema', 'pg_catalog', 'pg_toast')
      ORDER BY schema_name;
    `)
    
    console.log('📊 Найденные схемы:')
    schemas.rows.forEach((row: Record<string, unknown>, index: number) => {
      console.log(`${index + 1}. ${row.schema_name}`)
    })
    
    console.log('\n' + '='.repeat(50))
    
    // Проверяем таблицы в каждой схеме
    for (const schema of schemas.rows) {
      const schemaName = schema.schema_name
      console.log(`\n📋 Таблицы в схеме "${schemaName}":`)
      
      const tables = await db.execute(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = '${schemaName}' 
        ORDER BY table_name;
      `)
      
      if (tables.rows.length === 0) {
        console.log('  (пустая схема)')
      } else {
        tables.rows.forEach((row: Record<string, unknown>, index: number) => {
          console.log(`  ${index + 1}. ${row.table_name}`)
        })
      }
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error)
  }
}

checkAllSchemas()
