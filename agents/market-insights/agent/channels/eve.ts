import {eveChannel} from 'eve/channels/eve';
import {localDev,placeholderAuth} from 'eve/channels/auth';
// Scheduled publishing has no public interactive access. Both policies deny production requests.
export default eveChannel({auth:[localDev(),placeholderAuth()]});
