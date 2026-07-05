import { mount } from 'cypress/react18';
import '@testing-library/cypress/add-commands';

Cypress.Commands.add('mount', mount);
