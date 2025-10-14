/**
 * OpenOrdinals Publishing Protocols Tests
 * Comprehensive test suite for publishing protocols functionality
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { PublishingProtocolsManager, createPublishingProtocolsManager } from '../src/publishing-protocols';
import { MetadataManager, createMetadataManager } from '../src/metadata-core';

describe('PublishingProtocolsManager', () => {
  let publishingManager: PublishingProtocolsManager;
  let metadataManager: MetadataManager;

  beforeEach(() => {
    metadataManager = createMetadataManager();
    publishingManager = createPublishingProtocolsManager(metadataManager);
  });

  describe('author management', () => {
    it('should create author metadata', () => {
      const authorId = publishingManager.createAuthor('Test Author', 'A test author');
      
      expect(authorId).toBeDefined();
      expect(authorId).toMatch(/^metadata_\d+_[a-z0-9]+$/);
    });

    it('should get author by ID', () => {
      const authorId = publishingManager.createAuthor('Test Author', 'A test author');
      const author = publishingManager.getAuthor(authorId);
      
      expect(author).toBeDefined();
      expect(author?.name).toBe('Test Author');
      expect(author?.description).toBe('A test author');
    });

    it('should update author information', () => {
      const authorId = publishingManager.createAuthor('Test Author');
      const success = publishingManager.updateAuthor(authorId, {
        description: 'Updated description'
      });
      
      expect(success).toBe(true);
      
      const author = publishingManager.getAuthor(authorId);
      expect(author?.description).toBe('Updated description');
    });

    it('should return undefined for non-existent author', () => {
      const author = publishingManager.getAuthor('non-existent-id');
      expect(author).toBeUndefined();
    });
  });

  describe('book management', () => {
    it('should create book metadata', () => {
      const bookId = publishingManager.createBook('Test Book', [], undefined, '978-1234567890', 'en', 1);
      
      expect(bookId).toBeDefined();
      expect(bookId).toMatch(/^metadata_\d+_[a-z0-9]+$/);
    });

    it('should create book with authors', () => {
      const authorId = publishingManager.createAuthor('Test Author');
      const bookId = publishingManager.createBook('Test Book', [authorId]);
      
      const book = publishingManager.getBook(bookId);
      expect(book?.authors).toHaveLength(1);
      expect(book?.authors[0]['@id']).toBe(authorId);
    });

    it('should get book by ID', () => {
      const bookId = publishingManager.createBook('Test Book');
      const book = publishingManager.getBook(bookId);
      
      expect(book).toBeDefined();
      expect(book?.title).toBe('Test Book');
    });

    it('should update book information', () => {
      const bookId = publishingManager.createBook('Test Book');
      const success = publishingManager.updateBook(bookId, {
        title: 'Updated Book'
      });
      
      expect(success).toBe(true);
      
      const book = publishingManager.getBook(bookId);
      expect(book?.title).toBe('Updated Book');
    });
  });

  describe('chapter management', () => {
    it('should create chapter metadata', () => {
      const chapterId = publishingManager.createChapter('Test Chapter', 1, 'A test chapter');
      
      expect(chapterId).toBeDefined();
      expect(chapterId).toMatch(/^metadata_\d+_[a-z0-9]+$/);
    });

    it('should get chapter by ID', () => {
      const chapterId = publishingManager.createChapter('Test Chapter', 1);
      const chapter = publishingManager.getChapter(chapterId);
      
      expect(chapter).toBeDefined();
      expect(chapter?.title).toBe('Test Chapter');
      expect(chapter?.order).toBe(1);
    });

    it('should update chapter information', () => {
      const chapterId = publishingManager.createChapter('Test Chapter');
      const success = publishingManager.updateChapter(chapterId, {
        title: 'Updated Chapter'
      });
      
      expect(success).toBe(true);
      
      const chapter = publishingManager.getChapter(chapterId);
      expect(chapter?.title).toBe('Updated Chapter');
    });
  });

  describe('publisher management', () => {
    it('should create publisher metadata', () => {
      const publisherId = publishingManager.createPublisher('Test Publisher', 'A test publisher', 'https://example.com');
      
      expect(publisherId).toBeDefined();
      expect(publisherId).toMatch(/^metadata_\d+_[a-z0-9]+$/);
    });

    it('should get publisher by ID', () => {
      const publisherId = publishingManager.createPublisher('Test Publisher');
      const publisher = publishingManager.getPublisher(publisherId);
      
      expect(publisher).toBeDefined();
      expect(publisher?.name).toBe('Test Publisher');
    });

    it('should update publisher information', () => {
      const publisherId = publishingManager.createPublisher('Test Publisher');
      const success = publishingManager.updatePublisher(publisherId, {
        description: 'Updated description'
      });
      
      expect(success).toBe(true);
      
      const publisher = publishingManager.getPublisher(publisherId);
      expect(publisher?.description).toBe('Updated description');
    });
  });

  describe('linking operations', () => {
    let authorId: string;
    let bookId: string;
    let chapterId: string;
    let publisherId: string;

    beforeEach(() => {
      authorId = publishingManager.createAuthor('Test Author');
      bookId = publishingManager.createBook('Test Book');
      chapterId = publishingManager.createChapter('Test Chapter', 1);
      publisherId = publishingManager.createPublisher('Test Publisher');
    });

    it('should link book to author', () => {
      const success = publishingManager.linkBookToAuthor(bookId, authorId);
      
      expect(success).toBe(true);
      
      const book = publishingManager.getBook(bookId);
      const author = publishingManager.getAuthor(authorId);
      
      expect(book?.authors).toHaveLength(1);
      expect(book?.authors[0]['@id']).toBe(authorId);
      expect(author?.books).toHaveLength(1);
      expect(author?.books[0]['@id']).toBe(bookId);
    });

    it('should link chapter to book', () => {
      const success = publishingManager.linkChapterToBook(chapterId, bookId);
      
      expect(success).toBe(true);
      
      const book = publishingManager.getBook(bookId);
      expect(book?.chapters).toHaveLength(1);
      expect(book?.chapters[0]['@id']).toBe(chapterId);
    });

    it('should link book to publisher', () => {
      const success = publishingManager.linkBookToPublisher(bookId, publisherId);
      
      expect(success).toBe(true);
      
      const book = publishingManager.getBook(bookId);
      expect(book?.publisher).toBeDefined();
      expect(book?.publisher?.['@id']).toBe(publisherId);
    });

    it('should return false for invalid links', () => {
      const success = publishingManager.linkBookToAuthor('non-existent', authorId);
      expect(success).toBe(false);
    });
  });

  describe('publishing hierarchy', () => {
    let authorId: string;
    let bookId: string;
    let chapterId: string;

    beforeEach(() => {
      authorId = publishingManager.createAuthor('Test Author');
      bookId = publishingManager.createBook('Test Book', [authorId]);
      chapterId = publishingManager.createChapter('Test Chapter', 1);
      
      publishingManager.linkChapterToBook(chapterId, bookId);
    });

    it('should get publishing hierarchy for author', () => {
      const hierarchy = publishingManager.getPublishingHierarchy(authorId);
      
      expect(hierarchy).toBeDefined();
      expect(hierarchy?.author.name).toBe('Test Author');
      expect(hierarchy?.books).toHaveLength(1);
      expect(hierarchy?.books[0].title).toBe('Test Book');
      expect(hierarchy?.books[0].chapters).toHaveLength(1);
      expect(hierarchy?.books[0].chapters[0].title).toBe('Test Chapter');
    });

    it('should return undefined for non-existent author', () => {
      const hierarchy = publishingManager.getPublishingHierarchy('non-existent');
      expect(hierarchy).toBeUndefined();
    });
  });

  describe('publishing search', () => {
    beforeEach(() => {
      const authorId = publishingManager.createAuthor('Test Author');
      const bookId = publishingManager.createBook('Test Book', [authorId], undefined, '978-1234567890', 'en');
      const publisherId = publishingManager.createPublisher('Test Publisher');
      
      publishingManager.linkBookToPublisher(bookId, publisherId);
    });

    it('should search by protocol', () => {
      const results = publishingManager.searchPublishing({ protocol: 'author' });
      expect(results).toHaveLength(1);
    });

    it('should search by author name', () => {
      const results = publishingManager.searchPublishing({ authorName: 'Test' });
      expect(results.length).toBeGreaterThan(0);
    });

    it('should search by book title', () => {
      const results = publishingManager.searchPublishing({ bookTitle: 'Test' });
      expect(results.length).toBeGreaterThan(0);
    });

    it('should search by publisher name', () => {
      const results = publishingManager.searchPublishing({ publisherName: 'Test' });
      expect(results.length).toBeGreaterThan(0);
    });

    it('should search by ISBN', () => {
      const results = publishingManager.searchPublishing({ isbn: '978-1234567890' });
      expect(results.length).toBeGreaterThan(0);
    });

    it('should search by language', () => {
      const results = publishingManager.searchPublishing({ language: 'en' });
      expect(results.length).toBeGreaterThan(0);
    });

    it('should apply pagination', () => {
      const results = publishingManager.searchPublishing({ limit: 1, offset: 0 });
      expect(results).toHaveLength(1);
    });
  });

  describe('publishing statistics', () => {
    beforeEach(() => {
      publishingManager.createAuthor('Author 1');
      publishingManager.createAuthor('Author 2');
      publishingManager.createBook('Book 1', [], undefined, '978-1234567890', 'en');
      publishingManager.createBook('Book 2', [], undefined, '978-0987654321', 'es');
      publishingManager.createChapter('Chapter 1', 1);
      publishingManager.createChapter('Chapter 2', 2);
      publishingManager.createPublisher('Publisher 1');
    });

    it('should get publishing statistics', () => {
      const stats = publishingManager.getPublishingStats();
      
      expect(stats.totalAuthors).toBe(2);
      expect(stats.totalBooks).toBe(2);
      expect(stats.totalChapters).toBe(2);
      expect(stats.totalPublishers).toBe(1);
      expect(stats.booksByLanguage.en).toBe(1);
      expect(stats.booksByLanguage.es).toBe(1);
    });
  });

  describe('publishing validation', () => {
    let authorId: string;

    beforeEach(() => {
      authorId = publishingManager.createAuthor('Test Author');
    });

    it('should validate correct publishing hierarchy', () => {
      const bookId = publishingManager.createBook('Test Book', [authorId]);
      const chapterId = publishingManager.createChapter('Test Chapter', 1);
      
      publishingManager.linkChapterToBook(chapterId, bookId);
      
      const validation = publishingManager.validatePublishingHierarchy(authorId);
      expect(validation.valid).toBe(true);
      expect(validation.issues).toHaveLength(0);
    });

    it('should detect validation issues', () => {
      const validation = publishingManager.validatePublishingHierarchy('non-existent');
      expect(validation.valid).toBe(false);
      expect(validation.issues).toContain('Author not found');
    });
  });

  describe('publishing export', () => {
    let authorId: string;

    beforeEach(() => {
      authorId = publishingManager.createAuthor('Test Author');
      const bookId = publishingManager.createBook('Test Book', [authorId]);
      const chapterId = publishingManager.createChapter('Test Chapter', 1);
      
      publishingManager.linkChapterToBook(chapterId, bookId);
    });

    it('should export publishing hierarchy as metadata', () => {
      const metadata = publishingManager.exportPublishingHierarchy(authorId);
      
      expect(metadata).toBeDefined();
      expect(metadata.length).toBeGreaterThan(0);
    });

    it('should return empty array for non-existent author', () => {
      const metadata = publishingManager.exportPublishingHierarchy('non-existent');
      expect(metadata).toHaveLength(0);
    });
  });

  describe('filtering operations', () => {
    let bookId: string;
    let publisherId: string;
    let chapterId1: string;
    let chapterId2: string;

    beforeEach(() => {
      publisherId = publishingManager.createPublisher('Test Publisher');
      bookId = publishingManager.createBook('Test Book', [], publisherId, '978-1234567890', 'en');
      chapterId1 = publishingManager.createChapter('Chapter 1', 1);
      chapterId2 = publishingManager.createChapter('Chapter 2', 2);
      
      publishingManager.linkChapterToBook(chapterId1, bookId);
      publishingManager.linkChapterToBook(chapterId2, bookId);
    });

    it('should get books by language', () => {
      const books = publishingManager.getBooksByLanguage('en');
      
      expect(books).toHaveLength(1);
      expect(books[0].title).toBe('Test Book');
    });

    it('should get books by publisher', () => {
      const books = publishingManager.getBooksByPublisher(publisherId);
      
      expect(books).toHaveLength(1);
      expect(books[0].title).toBe('Test Book');
    });

    it('should get chapters by book', () => {
      const chapters = publishingManager.getChaptersByBook(bookId);
      
      expect(chapters).toHaveLength(2);
      expect(chapters[0].title).toBe('Chapter 1');
      expect(chapters[1].title).toBe('Chapter 2');
      expect(chapters[0].order).toBe(1);
      expect(chapters[1].order).toBe(2);
    });
  });
});
