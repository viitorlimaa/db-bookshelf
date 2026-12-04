import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '../../../configure-app';
import { BooksController } from '../books.controller';
import { BooksService } from '../books.service';

describe('BooksController API key protection', () => {
  let app: INestApplication;
  const originalApiKey = process.env.ADMIN_API_KEY;
  const booksService = {
    createBook: jest.fn().mockResolvedValue({ id: 1, title: 'Protected book' }),
    getBooks: jest.fn().mockResolvedValue([]),
    getBook: jest.fn(),
    updateBook: jest.fn(),
    deleteBook: jest.fn(),
  };

  beforeAll(async () => {
    process.env.ADMIN_API_KEY = 'test-api-key';
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BooksController],
      providers: [{ provide: BooksService, useValue: booksService }],
    }).compile();

    app = module.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    if (originalApiKey === undefined) {
      delete process.env.ADMIN_API_KEY;
    } else {
      process.env.ADMIN_API_KEY = originalApiKey;
    }
  });

  it('rejects writes when the key is missing or incorrect', async () => {
    await request(app.getHttpServer())
      .post('/books')
      .send({ title: 'Protected book', author: 'Test' })
      .expect(401);

    await request(app.getHttpServer())
      .post('/books')
      .set('x-api-key', 'wrong-key')
      .send({ title: 'Protected book', author: 'Test' })
      .expect(401);
  });

  it('fails closed when ADMIN_API_KEY is unset', async () => {
    delete process.env.ADMIN_API_KEY;

    try {
      await request(app.getHttpServer())
        .post('/books')
        .set('x-api-key', 'test-api-key')
        .send({ title: 'Protected book', author: 'Test' })
        .expect(401);
    } finally {
      process.env.ADMIN_API_KEY = 'test-api-key';
    }
  });

  it('allows valid writes and leaves reads public', async () => {
    await request(app.getHttpServer())
      .post('/books')
      .set('x-api-key', 'test-api-key')
      .send({ title: 'Protected book', author: 'Test' })
      .expect(201);

    await request(app.getHttpServer()).get('/books').expect(200);
  });
});
