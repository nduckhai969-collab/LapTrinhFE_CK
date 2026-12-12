export class DateTimeHelper {
  private static readonly PAD_LENGTH = 2;

  private readonly date: Date | null;

  private constructor(date: Date | null) {
    this.date = date;
  }

  static from(raw: string | null | undefined): DateTimeHelper {
    if (typeof raw !== 'string' || raw === '') {
      return new DateTimeHelper(null);
    }
    const normalized = raw.includes(' ') ? raw.replace(' ', 'T') : raw;
    const parsed = new Date(normalized);
    return new DateTimeHelper(Number.isNaN(parsed.getTime()) ? null : parsed);
  }

  static now(): DateTimeHelper {
    return new DateTimeHelper(new Date());
  }

  static compareAscending(first: string, second: string): number {
    return DateTimeHelper.from(first).toTimestamp() - DateTimeHelper.from(second).toTimestamp();
  }

  static compareDescending(first: string, second: string): number {
    return DateTimeHelper.from(second).toTimestamp() - DateTimeHelper.from(first).toTimestamp();
  }

  private static pad(value: number): string {
    return String(value).padStart(DateTimeHelper.PAD_LENGTH, '0');
  }

  get isValid(): boolean {
    return this.date !== null;
  }

  toTimestamp(): number {
    return this.date === null ? 0 : this.date.getTime();
  }

  toIsoString(): string {
    return this.date === null ? '' : this.date.toISOString();
  }

  formatMessage(): string {
    if (this.date === null) return '';
    const clock = `${DateTimeHelper.pad(this.date.getHours())}:${DateTimeHelper.pad(this.date.getMinutes())}`;
    const day = `${DateTimeHelper.pad(this.date.getDate())}/${DateTimeHelper.pad(this.date.getMonth() + 1)}/${this.date.getFullYear()}`;
    return `${clock} ${day}`;
  }

  formatClock(): string {
    if (this.date === null) return '';
    return this.date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  }

  formatDateTime(): string {
    if (this.date === null) return '';
    return this.date.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  formatNotification(): string {
    if (this.date === null) return '';
    return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' })
      .format(this.date);
  }
}
