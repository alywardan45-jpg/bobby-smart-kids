import { db } from './db';

/**
 * Deletes one child and every record that belongs to that child only.
 * Refuses to delete the last remaining child. Other children's rows are
 * matched by childId (or by their conversation ids) and never touched.
 */
export async function deleteChildCompletely(childId: string): Promise<void> {
  const remaining = await db.children.count();
  if (remaining <= 1) {
    throw new Error('Cannot delete the last child profile');
  }

  await db.transaction(
    'rw',
    [
      db.children,
      db.readingProgress,
      db.achievements,
      db.quizAttempts,
      db.gameResults,
      db.learningSessions,
      db.conversations,
      db.messages,
      db.geminiTranscripts,
    ],
    async () => {
      const conversationIds = (
        await db.conversations.where('childId').equals(childId).toArray()
      ).map((conversation) => conversation.id);
      if (conversationIds.length > 0) {
        await db.messages.where('conversationId').anyOf(conversationIds).delete();
      }
      await db.conversations.where('childId').equals(childId).delete();
      await db.readingProgress.where('childId').equals(childId).delete();
      await db.achievements.where('childId').equals(childId).delete();
      await db.quizAttempts.where('childId').equals(childId).delete();
      await db.gameResults.where('childId').equals(childId).delete();
      await db.learningSessions.where('childId').equals(childId).delete();
      await db.geminiTranscripts.where('childId').equals(childId).delete();
      await db.children.delete(childId);
    },
  );
}
