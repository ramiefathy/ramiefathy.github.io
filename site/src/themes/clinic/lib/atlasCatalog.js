// Build-time only: never import the unfiltered app catalog into a React island.
import catalog from '../../../data/apps.json';
import { publicApps } from '../../../utils/appCatalog.js';
export const apps = publicApps(catalog);
