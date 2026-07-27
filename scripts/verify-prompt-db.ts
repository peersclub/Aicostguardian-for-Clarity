import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Starting PromptTemplate verification...');

    // 1. Find a user to associate with
    const user = await prisma.user.findFirst();
    if (!user) {
        console.error('No user found. Cannot verify PromptTemplate.');
        return;
    }
    console.log(`Using user: ${user.email} (${user.id})`);

    // 2. Create a prompt template
    const template = await prisma.promptTemplate.create({
        data: {
            userId: user.id,
            title: 'Test Prompt',
            content: 'This is a test prompt content.',
            category: 'Testing',
            tags: ['test', 'verification'],
            isFavorite: true,
        },
    });
    console.log('Created template:', template.id);

    // 3. Read the template
    const fetchedTemplate = await prisma.promptTemplate.findUnique({
        where: { id: template.id },
    });
    if (!fetchedTemplate) {
        throw new Error('Failed to fetch created template');
    }
    console.log('Fetched template:', fetchedTemplate.title);

    // 4. Update the template
    const updatedTemplate = await prisma.promptTemplate.update({
        where: { id: template.id },
        data: {
            title: 'Updated Test Prompt',
            isFavorite: false,
        },
    });
    console.log('Updated template:', updatedTemplate.title, 'Favorite:', updatedTemplate.isFavorite);

    // 5. Delete the template
    await prisma.promptTemplate.delete({
        where: { id: template.id },
    });
    console.log('Deleted template');

    // 6. Verify deletion
    const deletedTemplate = await prisma.promptTemplate.findUnique({
        where: { id: template.id },
    });
    if (deletedTemplate) {
        throw new Error('Template was not deleted');
    }
    console.log('Verification successful!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
