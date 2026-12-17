import { RuleTester } from 'eslint';
import rule from '../order';
import { genericCases } from './utils';

RuleTester.setDefaultConfig({
  languageOptions: {
    ecmaVersion: 6,
    sourceType: 'module',
    parserOptions: {
      ecmaFeatures: { jsx: true },
    },
  },
});

var ruleTester = new RuleTester();
ruleTester.run('order', rule, {
  valid: [
    // it should pass generic cases
    ...genericCases,

    // should pass if injection at the top
    `
      import { useState } from 'react';
      import { di } from 'react-magnetic-di';

      function MyComponent() {
        di(useState);
        return useState(false);
      }
    `,
    // should pass if multiple injections sparated by comments
    `
      import { useState, useContext } from 'react';
      import { di } from 'react-magnetic-di';

      function MyComponent() {
        di(useState);
        // comment
        di(useContext);
        return useState(false);
      }
    `,

    // should pass when pragma at the top
    `
      import { useState, useContext } from 'react';
      import { di } from 'react-magnetic-di';

      function MyComponent() {
        "use memo"
        di(useState);
        return useState(false);
      }
    `,
    // should pass when multiple pragmas and injections at the top
    `
      import { useState, useContext } from 'react';
      import { di } from 'react-magnetic-di';

      function MyComponent() {
        "use strict"
        "use memo"
        di(useState);
        di(useContext);
        return useState(false);
      }
    `,
  ],

  invalid: [
    {
      // should fail if a declaration is before injection
      code: `
          import { useState } from 'react';
          import { di } from 'react-magnetic-di';
          function MyComponent() {
            let result;
            di(useState);
            return useState(false);
          }
        `,
      errors: [
        {
          messageId: 'wrongOrder',
          type: 'ExpressionStatement',
        },
      ],
    },
    {
      // should fail once if a declaration is before multiple injections
      code: `
          import { useState, useContext } from 'react';
          import { di } from 'react-magnetic-di';
          function MyComponent() {
            let result;
            di(useState);
            di(useContext);
            return useState(false);
          }
        `,
      errors: [
        {
          messageId: 'wrongOrder',
          type: 'ExpressionStatement',
          line: 6,
        },
      ],
    },
    {
      // should fail if a statement is between injections
      code: `
          import { useState, useContext } from 'react';
          import { di } from 'react-magnetic-di';
          function MyComponent() {
            di(useState);
            let result;
            di(useContext);
            return useState(false);
          }
        `,
      errors: [
        {
          messageId: 'wrongOrder',
          type: 'ExpressionStatement',
          line: 7,
        },
      ],
    },
    {
      // should fail if a statement is between injections after a pragma
      code: `
          import { useState, useContext } from 'react';
          import { di } from 'react-magnetic-di';
          function MyComponent() {
            "use memo"
            di(useState);
            let result;
            di(useContext);
            return useState(false);
          }
        `,
      errors: [
        {
          messageId: 'wrongOrder',
          type: 'ExpressionStatement',
          line: 8,
        },
      ],
    },
  ],
});
