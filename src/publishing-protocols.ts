/**
 * OpenOrdinals Publishing Protocols
 * Implementation of author, book, chapter, and publisher metadata protocols
 */

import { 
  Author, 
  Book, 
  Chapter, 
  Publisher, 
  Metadata, 
  MetadataManager,
  MetadataOptions,
  Link,
  Linked
} from './metadata-core';
import { MetadataSearchOptions } from './metadata-types';

export interface PublishingSearchOptions extends MetadataSearchOptions {
  authorName?: string;
  bookTitle?: string;
  publisherName?: string;
  isbn?: string;
  language?: string;
}

export interface PublishingHierarchy {
  author: Author;
  books: (Book & { chapters: (Chapter & { order?: number })[] })[];
}

export interface PublishingStats {
  totalAuthors: number;
  totalBooks: number;
  totalChapters: number;
  totalPublishers: number;
  booksByLanguage: { [language: string]: number };
  booksByPublisher: { [publisher: string]: number };
}

/**
 * Publishing Protocols Manager Class
 * Handles all publishing-related metadata operations
 */
export class PublishingProtocolsManager {
  private metadataManager: MetadataManager;
  private publishingStore: Map<string, any> = new Map();

  constructor(metadataManager: MetadataManager) {
    this.metadataManager = metadataManager;
  }

  /**
   * Create author metadata
   */
  createAuthor(name: string, description?: string): string {
    const authorData: Author = {
      name,
      description,
      books: []
    };

    const metadata = this.metadataManager.createMetadata({
      protocol: 'author',
      data: authorData
    });

    this.publishingStore.set(metadata.id!, { type: 'author', data: authorData });
    return metadata.id!;
  }

  /**
   * Get author by ID
   */
  getAuthor(authorId: string): Author | undefined {
    const stored = this.publishingStore.get(authorId);
    return stored?.type === 'author' ? stored.data : undefined;
  }

  /**
   * Update author information
   */
  updateAuthor(authorId: string, updates: Partial<Author>): boolean {
    const stored = this.publishingStore.get(authorId);
    if (!stored || stored.type !== 'author') return false;

    const updated = { ...stored.data, ...updates };
    stored.data = updated;
    this.publishingStore.set(authorId, stored);

    // Update metadata
    this.metadataManager.setMetadataProperty(authorId, 'author', updated);
    return true;
  }

  /**
   * Create book metadata
   */
  createBook(
    title: string, 
    authors?: (string | Linked<Author>)[], 
    publisher?: string | Linked<Publisher>,
    isbn?: string,
    language?: string,
    edition?: number
  ): string {
    // Convert string authors to Linked objects
    const linkedAuthors = authors?.map(author => 
      typeof author === 'string' ? { '@id': author } : author
    ) || [];

    const bookData: Book = {
      title,
      authors: linkedAuthors,
      publisher,
      isbn,
      language,
      edition,
      chapters: []
    };

    const metadata = this.metadataManager.createMetadata({
      protocol: 'book',
      data: bookData
    });

    this.publishingStore.set(metadata.id!, { type: 'book', data: bookData });
    return metadata.id!;
  }

  /**
   * Get book by ID
   */
  getBook(bookId: string): Book | undefined {
    const stored = this.publishingStore.get(bookId);
    return stored?.type === 'book' ? stored.data : undefined;
  }

  /**
   * Update book information
   */
  updateBook(bookId: string, updates: Partial<Book>): boolean {
    const stored = this.publishingStore.get(bookId);
    if (!stored || stored.type !== 'book') return false;

    const updated = { ...stored.data, ...updates };
    stored.data = updated;
    this.publishingStore.set(bookId, stored);

    // Update metadata
    this.metadataManager.setMetadataProperty(bookId, 'book', updated);
    return true;
  }

  /**
   * Create chapter metadata
   */
  createChapter(
    title: string, 
    order?: number, 
    description?: string
  ): string {
    const chapterData: Chapter = {
      title,
      order,
      description
    };

    const metadata = this.metadataManager.createMetadata({
      protocol: 'chapter',
      data: chapterData
    });

    this.publishingStore.set(metadata.id!, { type: 'chapter', data: chapterData });
    return metadata.id!;
  }

  /**
   * Get chapter by ID
   */
  getChapter(chapterId: string): Chapter | undefined {
    const stored = this.publishingStore.get(chapterId);
    return stored?.type === 'chapter' ? stored.data : undefined;
  }

  /**
   * Update chapter information
   */
  updateChapter(chapterId: string, updates: Partial<Chapter>): boolean {
    const stored = this.publishingStore.get(chapterId);
    if (!stored || stored.type !== 'chapter') return false;

    const updated = { ...stored.data, ...updates };
    stored.data = updated;
    this.publishingStore.set(chapterId, stored);

    // Update metadata
    this.metadataManager.setMetadataProperty(chapterId, 'chapter', updated);
    return true;
  }

  /**
   * Create publisher metadata
   */
  createPublisher(name: string, description?: string, url?: string): string {
    const publisherData: Publisher = {
      name,
      description,
      url
    };

    const metadata = this.metadataManager.createMetadata({
      protocol: 'publisher',
      data: publisherData
    });

    this.publishingStore.set(metadata.id!, { type: 'publisher', data: publisherData });
    return metadata.id!;
  }

  /**
   * Get publisher by ID
   */
  getPublisher(publisherId: string): Publisher | undefined {
    const stored = this.publishingStore.get(publisherId);
    return stored?.type === 'publisher' ? stored.data : undefined;
  }

  /**
   * Update publisher information
   */
  updatePublisher(publisherId: string, updates: Partial<Publisher>): boolean {
    const stored = this.publishingStore.get(publisherId);
    if (!stored || stored.type !== 'publisher') return false;

    const updated = { ...stored.data, ...updates };
    stored.data = updated;
    this.publishingStore.set(publisherId, stored);

    // Update metadata
    this.metadataManager.setMetadataProperty(publisherId, 'publisher', updated);
    return true;
  }

  /**
   * Link book to author
   */
  linkBookToAuthor(bookId: string, authorId: string): boolean {
    const book = this.getBook(bookId);
    const author = this.getAuthor(authorId);
    
    if (!book || !author) return false;

    // Add author to book
    const authorLink: Linked<Author> = { '@id': authorId };
    if (!book.authors) book.authors = [];
    book.authors.push(authorLink);

    // Add book to author
    const bookLink: Linked<Book> = { '@id': bookId };
    if (!author.books) author.books = [];
    author.books.push(bookLink);

    // Update both
    this.updateBook(bookId, book);
    this.updateAuthor(authorId, author);
    return true;
  }

  /**
   * Link chapter to book
   */
  linkChapterToBook(chapterId: string, bookId: string): boolean {
    const chapter = this.getChapter(chapterId);
    const book = this.getBook(bookId);
    
    if (!chapter || !book) return false;

    // Add chapter to book
    const chapterLink: Linked<Chapter> = { '@id': chapterId };
    if (!book.chapters) book.chapters = [];
    book.chapters.push(chapterLink);

    // Update book
    this.updateBook(bookId, book);
    return true;
  }

  /**
   * Link book to publisher
   */
  linkBookToPublisher(bookId: string, publisherId: string): boolean {
    const book = this.getBook(bookId);
    const publisher = this.getPublisher(publisherId);
    
    if (!book || !publisher) return false;

    // Add publisher to book
    const publisherLink: Linked<Publisher> = { '@id': publisherId };
    book.publisher = publisherLink;

    // Update book
    this.updateBook(bookId, book);
    return true;
  }

  /**
   * Get publishing hierarchy for an author
   */
  getPublishingHierarchy(authorId: string): PublishingHierarchy | undefined {
    const author = this.getAuthor(authorId);
    if (!author) return undefined;

    const books: (Book & { chapters: (Chapter & { order?: number })[] })[] = [];

    // Find all books by this author
    this.publishingStore.forEach((stored, id) => {
      if (stored.type === 'book') {
        const book = stored.data as Book;
        if (book.authors?.some(a => 
          typeof a === 'string' ? a === authorId : a['@id'] === authorId
        )) {
          const chapters: (Chapter & { order?: number })[] = [];
          
          // Get chapters for this book
          book.chapters?.forEach(chapterRef => {
            const chapterId = typeof chapterRef === 'string' ? chapterRef : chapterRef['@id'];
            const chapter = this.getChapter(chapterId);
            if (chapter) {
              chapters.push(chapter);
            }
          });

          // Sort chapters by order
          chapters.sort((a, b) => (a.order || 0) - (b.order || 0));

          books.push({ ...book, chapters });
        }
      }
    });

    return { author, books };
  }

  /**
   * Search publishing by criteria
   */
  searchPublishing(options: PublishingSearchOptions): Metadata[] {
    const results: Metadata[] = [];

    this.publishingStore.forEach((stored, id) => {
      const metadata = this.metadataManager.getMetadata(id);
      if (!metadata) return;

      let matches = true;

      // Filter by type
      if (options.protocol) {
        if (stored.type !== options.protocol) {
          matches = false;
        }
      }

      // Filter by author name
      if (options.authorName && matches) {
        if (stored.type === 'author') {
          matches = stored.data.name.toLowerCase().includes(options.authorName.toLowerCase());
        } else if (stored.type === 'book') {
          matches = stored.data.authors?.some(a => 
            typeof a === 'string' ? a.toLowerCase().includes(options.authorName.toLowerCase()) : false
          ) || false;
        } else {
          matches = false;
        }
      }

      // Filter by book title
      if (options.bookTitle && matches && stored.type === 'book') {
        matches = stored.data.title.toLowerCase().includes(options.bookTitle.toLowerCase());
      }

      // Filter by publisher name
      if (options.publisherName && matches && stored.type === 'publisher') {
        matches = stored.data.name.toLowerCase().includes(options.publisherName.toLowerCase());
      }

      // Filter by ISBN
      if (options.isbn && matches && stored.type === 'book') {
        matches = stored.data.isbn === options.isbn;
      }

      // Filter by language
      if (options.language && matches && stored.type === 'book') {
        matches = stored.data.language === options.language;
      }

      if (matches) {
        results.push(metadata);
      }
    });

    // Apply pagination
    const offset = options.offset || 0;
    const limit = options.limit || 100;
    return results.slice(offset, offset + limit);
  }

  /**
   * Get publishing statistics
   */
  getPublishingStats(): PublishingStats {
    const stats: PublishingStats = {
      totalAuthors: 0,
      totalBooks: 0,
      totalChapters: 0,
      totalPublishers: 0,
      booksByLanguage: {},
      booksByPublisher: {}
    };

    this.publishingStore.forEach(stored => {
      switch (stored.type) {
        case 'author':
          stats.totalAuthors++;
          break;
        case 'book':
          stats.totalBooks++;
          if (stored.data.language) {
            stats.booksByLanguage[stored.data.language] = (stats.booksByLanguage[stored.data.language] || 0) + 1;
          }
          if (stored.data.publisher) {
            const publisherName = typeof stored.data.publisher === 'string' 
              ? stored.data.publisher 
              : stored.data.publisher['@id'];
            stats.booksByPublisher[publisherName] = (stats.booksByPublisher[publisherName] || 0) + 1;
          }
          break;
        case 'chapter':
          stats.totalChapters++;
          break;
        case 'publisher':
          stats.totalPublishers++;
          break;
      }
    });

    return stats;
  }

  /**
   * Validate publishing hierarchy
   */
  validatePublishingHierarchy(authorId: string): { valid: boolean; issues: string[] } {
    const issues: string[] = [];
    const author = this.getAuthor(authorId);
    
    if (!author) {
      issues.push('Author not found');
      return { valid: false, issues };
    }

    // Check for orphaned books
    this.publishingStore.forEach((stored, id) => {
      if (stored.type === 'book') {
        const book = stored.data as Book;
        if (book.authors?.some(a => 
          typeof a === 'string' ? a === authorId : a['@id'] === authorId
        )) {
          // Check if book has chapters
          if (!book.chapters || book.chapters.length === 0) {
            issues.push(`Book ${id} has no chapters`);
          }

          // Check if chapters exist
          book.chapters?.forEach(chapterRef => {
            const chapterId = typeof chapterRef === 'string' ? chapterRef : chapterRef['@id'];
            const chapter = this.getChapter(chapterId);
            if (!chapter) {
              issues.push(`Chapter ${chapterId} referenced in book ${id} not found`);
            }
          });
        }
      }
    });

    return {
      valid: issues.length === 0,
      issues
    };
  }

  /**
   * Export publishing hierarchy as metadata
   */
  exportPublishingHierarchy(authorId: string): Metadata[] {
    const hierarchy = this.getPublishingHierarchy(authorId);
    if (!hierarchy) return [];

    const metadata: Metadata[] = [];

    // Export author
    const authorMetadata = this.metadataManager.getMetadata(authorId);
    if (authorMetadata) metadata.push(authorMetadata);

    // Export books and chapters
    hierarchy.books.forEach(book => {
      const bookMetadata = this.metadataManager.getMetadata(Object.keys(this.publishingStore).find(id => 
        this.publishingStore.get(id)?.type === 'book' && this.publishingStore.get(id)?.data.title === book.title
      )!);
      if (bookMetadata) metadata.push(bookMetadata);

      book.chapters.forEach(chapter => {
        const chapterMetadata = this.metadataManager.getMetadata(Object.keys(this.publishingStore).find(id => 
          this.publishingStore.get(id)?.type === 'chapter' && this.publishingStore.get(id)?.data.title === chapter.title
        )!);
        if (chapterMetadata) metadata.push(chapterMetadata);
      });
    });

    return metadata;
  }

  /**
   * Get books by language
   */
  getBooksByLanguage(language: string): Book[] {
    const books: Book[] = [];
    
    this.publishingStore.forEach(stored => {
      if (stored.type === 'book' && stored.data.language === language) {
        books.push(stored.data);
      }
    });

    return books;
  }

  /**
   * Get books by publisher
   */
  getBooksByPublisher(publisherId: string): Book[] {
    const books: Book[] = [];
    
    this.publishingStore.forEach(stored => {
      if (stored.type === 'book') {
        const book = stored.data as Book;
        if (book.publisher && 
            (typeof book.publisher === 'string' ? book.publisher === publisherId : book.publisher['@id'] === publisherId)) {
          books.push(book);
        }
      }
    });

    return books;
  }

  /**
   * Get chapters by book
   */
  getChaptersByBook(bookId: string): Chapter[] {
    const book = this.getBook(bookId);
    if (!book || !book.chapters) return [];

    const chapters: Chapter[] = [];
    
    book.chapters.forEach(chapterRef => {
      const chapterId = typeof chapterRef === 'string' ? chapterRef : chapterRef['@id'];
      const chapter = this.getChapter(chapterId);
      if (chapter) {
        chapters.push(chapter);
      }
    });

    // Sort by order
    return chapters.sort((a, b) => (a.order || 0) - (b.order || 0));
  }
}

/**
 * Factory function to create PublishingProtocolsManager
 */
export function createPublishingProtocolsManager(metadataManager: MetadataManager): PublishingProtocolsManager {
  return new PublishingProtocolsManager(metadataManager);
}
