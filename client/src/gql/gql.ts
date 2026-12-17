/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  query GetGuide($slug: String!) {\n    guide(slug: $slug) {\n      id\n      title\n      region\n      difficulty\n      lengthKm\n      body {\n        runs {\n          text\n          bold\n          italic\n          href\n        }\n      }\n      notices {\n        id\n        title\n        level\n        status\n        body {\n          runs {\n            text\n            bold\n            italic\n            href\n          }\n        }\n      }\n    }\n  }\n": typeof types.GetGuideDocument,
    "\n  query GetGuides {\n    guides {\n      id\n      slug\n      title\n      region\n      difficulty\n      lengthKm\n    }\n  }\n": typeof types.GetGuidesDocument,
    "\n  query NewTourGuides {\n    guides {\n      id\n      title\n    }\n  }\n": typeof types.NewTourGuidesDocument,
    "\n  mutation CreateTour($input: CreateTourInput!) {\n    createTour(input: $input) {\n      id\n      title\n    }\n  }\n": typeof types.CreateTourDocument,
    "\n  query Home($preview: Boolean) {\n    notices(preview: $preview) {\n      id\n      title\n      level\n      status\n      guideSlug\n      body {\n        runs {\n          text\n          bold\n          italic\n          href\n        }\n      }\n    }\n    guides {\n      slug\n      title\n      region\n      difficulty\n      lengthKm\n    }\n    popularGuides(limit: 6) {\n      slug\n      title\n      region\n    }\n    regions\n    tours(limit: 5) {\n      id\n      title\n      distanceM\n    }\n  }\n": typeof types.HomeDocument,
    "\n  query MyTours {\n    tours(limit: 200) {\n      id\n      title\n      user {\n        id\n      }\n    }\n  }\n": typeof types.MyToursDocument,
    "\n  query Tours {\n    tours(limit: 50) {\n      id\n      title\n      distanceM\n      user {\n        displayName\n      }\n      guide {\n        title\n      }\n      photos {\n        id\n      }\n    }\n  }\n": typeof types.ToursDocument,
};
const documents: Documents = {
    "\n  query GetGuide($slug: String!) {\n    guide(slug: $slug) {\n      id\n      title\n      region\n      difficulty\n      lengthKm\n      body {\n        runs {\n          text\n          bold\n          italic\n          href\n        }\n      }\n      notices {\n        id\n        title\n        level\n        status\n        body {\n          runs {\n            text\n            bold\n            italic\n            href\n          }\n        }\n      }\n    }\n  }\n": types.GetGuideDocument,
    "\n  query GetGuides {\n    guides {\n      id\n      slug\n      title\n      region\n      difficulty\n      lengthKm\n    }\n  }\n": types.GetGuidesDocument,
    "\n  query NewTourGuides {\n    guides {\n      id\n      title\n    }\n  }\n": types.NewTourGuidesDocument,
    "\n  mutation CreateTour($input: CreateTourInput!) {\n    createTour(input: $input) {\n      id\n      title\n    }\n  }\n": types.CreateTourDocument,
    "\n  query Home($preview: Boolean) {\n    notices(preview: $preview) {\n      id\n      title\n      level\n      status\n      guideSlug\n      body {\n        runs {\n          text\n          bold\n          italic\n          href\n        }\n      }\n    }\n    guides {\n      slug\n      title\n      region\n      difficulty\n      lengthKm\n    }\n    popularGuides(limit: 6) {\n      slug\n      title\n      region\n    }\n    regions\n    tours(limit: 5) {\n      id\n      title\n      distanceM\n    }\n  }\n": types.HomeDocument,
    "\n  query MyTours {\n    tours(limit: 200) {\n      id\n      title\n      user {\n        id\n      }\n    }\n  }\n": types.MyToursDocument,
    "\n  query Tours {\n    tours(limit: 50) {\n      id\n      title\n      distanceM\n      user {\n        displayName\n      }\n      guide {\n        title\n      }\n      photos {\n        id\n      }\n    }\n  }\n": types.ToursDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GetGuide($slug: String!) {\n    guide(slug: $slug) {\n      id\n      title\n      region\n      difficulty\n      lengthKm\n      body {\n        runs {\n          text\n          bold\n          italic\n          href\n        }\n      }\n      notices {\n        id\n        title\n        level\n        status\n        body {\n          runs {\n            text\n            bold\n            italic\n            href\n          }\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query GetGuide($slug: String!) {\n    guide(slug: $slug) {\n      id\n      title\n      region\n      difficulty\n      lengthKm\n      body {\n        runs {\n          text\n          bold\n          italic\n          href\n        }\n      }\n      notices {\n        id\n        title\n        level\n        status\n        body {\n          runs {\n            text\n            bold\n            italic\n            href\n          }\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GetGuides {\n    guides {\n      id\n      slug\n      title\n      region\n      difficulty\n      lengthKm\n    }\n  }\n"): (typeof documents)["\n  query GetGuides {\n    guides {\n      id\n      slug\n      title\n      region\n      difficulty\n      lengthKm\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query NewTourGuides {\n    guides {\n      id\n      title\n    }\n  }\n"): (typeof documents)["\n  query NewTourGuides {\n    guides {\n      id\n      title\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateTour($input: CreateTourInput!) {\n    createTour(input: $input) {\n      id\n      title\n    }\n  }\n"): (typeof documents)["\n  mutation CreateTour($input: CreateTourInput!) {\n    createTour(input: $input) {\n      id\n      title\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Home($preview: Boolean) {\n    notices(preview: $preview) {\n      id\n      title\n      level\n      status\n      guideSlug\n      body {\n        runs {\n          text\n          bold\n          italic\n          href\n        }\n      }\n    }\n    guides {\n      slug\n      title\n      region\n      difficulty\n      lengthKm\n    }\n    popularGuides(limit: 6) {\n      slug\n      title\n      region\n    }\n    regions\n    tours(limit: 5) {\n      id\n      title\n      distanceM\n    }\n  }\n"): (typeof documents)["\n  query Home($preview: Boolean) {\n    notices(preview: $preview) {\n      id\n      title\n      level\n      status\n      guideSlug\n      body {\n        runs {\n          text\n          bold\n          italic\n          href\n        }\n      }\n    }\n    guides {\n      slug\n      title\n      region\n      difficulty\n      lengthKm\n    }\n    popularGuides(limit: 6) {\n      slug\n      title\n      region\n    }\n    regions\n    tours(limit: 5) {\n      id\n      title\n      distanceM\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyTours {\n    tours(limit: 200) {\n      id\n      title\n      user {\n        id\n      }\n    }\n  }\n"): (typeof documents)["\n  query MyTours {\n    tours(limit: 200) {\n      id\n      title\n      user {\n        id\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Tours {\n    tours(limit: 50) {\n      id\n      title\n      distanceM\n      user {\n        displayName\n      }\n      guide {\n        title\n      }\n      photos {\n        id\n      }\n    }\n  }\n"): (typeof documents)["\n  query Tours {\n    tours(limit: 50) {\n      id\n      title\n      distanceM\n      user {\n        displayName\n      }\n      guide {\n        title\n      }\n      photos {\n        id\n      }\n    }\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;