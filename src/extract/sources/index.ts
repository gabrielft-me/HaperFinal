import { SourceDefinition } from '../cursor';
import { mapCompany } from '../../canon/mappers/companies';
import { mapQuote } from '../../canon/mappers/quotes';
import { mapPhoneCall } from '../../canon/mappers/phoneCalls';
import { mapEmailLog } from '../../canon/mappers/emailLog';

export const SOURCES: SourceDefinition[] = [
  {
    tableName: 'companies',
    realTableName: 'companies',
    cursorField: 'updated_at',
    mapper: mapCompany
  },
  {
    tableName: 'quotes',
    realTableName: 'quotes',
    cursorField: 'updated_at',
    mapper: mapQuote
  },
  {
    tableName: 'phone_call_events',
    realTableName: 'phone_call_events', // Or '"Phone_calls_events"' if case sensitive
    cursorField: 'completed_at',
    mapper: mapPhoneCall
  },
  {
    tableName: 'email_log',
    realTableName: 'email_log',
    cursorField: 'last_modified',
    mapper: mapEmailLog
  }
];
