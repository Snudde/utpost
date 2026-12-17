import { GraphQLError } from 'graphql';
import { createTourSchema } from '../lib/schemas.js';

// En resolver är en funktion per fält: (parent, args, context) => värdet.
// Saknas en resolver läser GraphQL egenskapen med samma namn på parent – därför behöver
// Guide.title ingen funktion, men Guide.lengthKm gör det (kolumnen heter length_km).
const iso = (d) => new Date(d).toISOString();

export const resolvers = {
  Query: {
    guides: async (_, args, { query }) =>
      (await query('select * from guides order by updated_at desc')).rows,
    popularGuides: async (_, { limit }, { query }) =>
      (await query('select * from guides where published = true order by id desc limit $1', [limit])).rows,
    guide: async (_, { slug, preview }, { query }) => {
      const row = (await query('select * from guides where slug = $1', [slug])).rows[0] ?? null;
      return row ? { ...row, _preview: preview } : null;
    },
    regions: async (_, args, { query }) =>
      (await query('select distinct region from guides order by region')).rows.map((r) => r.region),
    notices: async (_, { preview }, { user, cms }) => {
      if (!preview) return cms.notices();
      if (user?.role !== 'editor') {
        throw new GraphQLError('Förhandsgranskningen kräver rollen editor', { extensions: { code: 'FORBIDDEN' } });
      }
      return cms.previewNotices();
    },
    tours: async (_, { limit }, { query }) =>
      (await query('select * from tours order by started_at desc limit $1', [Math.min(limit, 200)])).rows,
    tour: async (_, { id }, { query }) =>
      (await query('select * from tours where id = $1', [id])).rows[0] ?? null,
  },

  Mutation: {
    createTour: async (_, { input }, { query, user }) => {
      if (!user) {
        throw new GraphQLError('Du måste vara inloggad', { extensions: { code: 'UNAUTHENTICATED' } });
      }
      // Samma schema som POST /api/tours: GraphQL kontrollerar typerna men inte gränserna.
      const parsed = createTourSchema.safeParse(input);
      if (!parsed.success) {
        throw new GraphQLError('ogiltig indata', {
          extensions: {
            code: 'BAD_USER_INPUT',
            issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
          },
        });
      }
      const { title, guideId, startedAt, distanceM, notes } = parsed.data;
      const result = await query(
        `insert into tours (user_id, guide_id, title, started_at, distance_m, notes)
         values ($1,$2,$3,$4,$5,$6) returning *`,
        [user.id, guideId ?? null, title, startedAt, distanceM, notes ?? null],
      );
      return result.rows[0];
    },
  },

  // Fältresolvers: översätter kolumnnamn till schemats namn.
  Guide: {
    lengthKm: (guide) => guide.length_km,
    body: async (guide, { preview }, { cms, user }) => {
      const isPreview = preview || guide._preview;
      if (isPreview) {
        if (user?.role !== 'editor') {
          throw new GraphQLError('Förhandsgranskningen kräver rollen editor', { extensions: { code: 'FORBIDDEN' } });
        }
        return cms.previewGuideBody(guide.slug);
      }
      return cms.publishedGuideBody(guide.slug);
    },
    heroImage: (guide) => guide.hero_image,
    updatedAt: (guide) => iso(guide.updated_at),
    notices: async (guide, args, { cms }) => (await cms.notices()).filter((notice) => notice.guideSlug === guide.slug),
  },

  User: {
    displayName: (user) => user.display_name,
    // password_hash finns på raden men inte i schemat – då går den inte att fråga efter.
  },

  LogPoint: {
    recordedAt: (log) => iso(log.recorded_at ?? log.t),
    elevationM: (log) => log.elevation_m,
    heartRate: (log) => log.heart_rate,
  },

  // Relationerna. Varje funktion körs fortfarande en gång PER TUR i svaret – men loadern samlar
  // ihop alla anrop och gör EN databasfråga för hela listan (loaders.js). tours { title user { displayName } }
  // kostade 1 + 50 frågor i M4; nu 2. Det var N+1-problemet.
  Tour: {
    startedAt: (tour) => iso(tour.started_at),
    distanceM: (tour) => tour.distance_m,
    user: (tour, args, { loaders }) => loaders.user.load(tour.user_id),
    guide: (tour, args, { loaders }) => (tour.guide_id ? loaders.guide.load(tour.guide_id) : null),
    photos: (tour, args, { loaders }) => loaders.photos.load(tour.id),
    logs: (tour, args, { loaders }) => loaders.logs.load(tour.id),
  },
};