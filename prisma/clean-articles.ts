import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting cleanup of articles...');
  
  const articles = await prisma.artikel.findMany();
  
  for (const article of articles) {
    const cleanJudul = article.judul.replace(/\*\*/g, '');
    const cleanKonten = article.konten.replace(/\*\*/g, '').replace(/### /g, '');
    const cleanExcerpt = article.excerpt ? article.excerpt.replace(/\*\*/g, '') : null;
    
    await prisma.artikel.update({
      where: { id: article.id },
      data: {
        judul: cleanJudul,
        konten: cleanKonten,
        excerpt: cleanExcerpt
      }
    });
    
    console.log(`Cleaned article: ${article.judul}`);
  }
  
  console.log('Finished cleanup!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
