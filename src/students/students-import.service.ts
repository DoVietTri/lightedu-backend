import { BadRequestException, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate, type ValidationError } from 'class-validator';
import ExcelJS from 'exceljs';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { StudentsService } from './student.service.js';
import { User } from '../users/entities/user.entity.js';

const MAX_ROWS = 2000;

@Injectable()
export class StudentsImportService {
  constructor(private studentsService: StudentsService) {}

  async import(file: Buffer, branchId: string, dryRun: boolean, user: User) {
    this.studentsService.assertAccess(user, branchId);

    const workbook = new ExcelJS.Workbook();
    try {
      await workbook.xlsx.load(file as any);
    } catch {
      throw new BadRequestException('Không đọc được file .xlsx');
    }
    const sheet = workbook.worksheets[0];
    if (!sheet) throw new BadRequestException('File không có dữ liệu');
    if (sheet.rowCount > MAX_ROWS + 1)
      throw new BadRequestException(`Tối đa ${MAX_ROWS} dòng mỗi lần`);

    const result = {
      dryRun,
      valid: 0,
      skipped: 0,
      errors: [] as { row: number; message: string }[],
    };
    const seen = new Set<string>();

    // dòng 1 là tiêu đề
    for (let n = 2; n <= sheet.rowCount; n++) {
      const row = sheet.getRow(n);
      if (!row.hasValues) continue;

      const text = (i: number) => row.getCell(i).text.trim();
      const phone = this.phone(text(5));
      const dto = plainToInstance(CreateStudentDto, {
        branchId,
        code: text(1) || undefined,
        fullName: text(2),
        birthDate: this.date(row.getCell(3).value),
        guardians:
          text(4) || phone
            ? [{ fullName: text(4), phone, relationship: text(6) || undefined }]
            : [],
      });

      const errors = await validate(dto);
      if (errors.length) {
        result.errors.push({ row: n, message: this.messages(errors) });
        continue;
      }

      const key = dto.code ?? `${dto.fullName}|${dto.birthDate}|${phone}`;
      try {
        if (seen.has(key) || (await this.studentsService.exists(dto))) {
          result.skipped++;
          continue;
        }
        seen.add(key);
        if (!dryRun) await this.studentsService.create(dto, user);
        result.valid++;
      } catch (error) {
        result.errors.push({ row: n, message: (error as Error).message });
      }
    }
    return result;
  }

  // Excel hay làm mất số 0 đầu của số điện thoại
  private phone(value: string) {
    const digits = value.replace(/[^\d+]/g, '').replace(/^\+?84/, '0');
    return digits.length === 9 && !digits.startsWith('0')
      ? `0${digits}`
      : digits;
  }

  private date(value: ExcelJS.CellValue) {
    if (!value) return undefined;
    if (value instanceof Date) return value.toISOString().slice(0, 10);
    const match = String(value)
      .trim()
      .match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!match) return String(value);
    const [, d, m, y] = match;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  private messages(errors: ValidationError[]): string {
    return errors
      .flatMap((e) =>
        e.children?.length
          ? [this.messages(e.children)]
          : Object.values(e.constraints ?? {}),
      )
      .join(', ');
  }

  async template() {
    const workbook = new ExcelJS.Workbook();

    // sheet đầu tiên là sheet được nhập, chỉ để tiêu đề
    const sheet = workbook.addWorksheet('Học viên');
    sheet.columns = [
      { header: 'Mã HS (có thể trống)', width: 22 },
      { header: 'Họ tên', width: 28 },
      { header: 'Ngày sinh', width: 16, style: { numFmt: 'dd/mm/yyyy' } },
      { header: 'Tên phụ huynh', width: 28 },
      { header: 'SĐT phụ huynh', width: 18, style: { numFmt: '@' } }, // giữ số 0 đầu
      { header: 'Quan hệ', width: 14 },
    ];
    sheet.getRow(1).font = { bold: true };
    sheet.views = [{ state: 'frozen', ySplit: 1 }];

    const guide = workbook.addWorksheet('Hướng dẫn');
    guide.getColumn(1).width = 80;
    guide.addRows([
      ['Nhập dữ liệu vào sheet "Học viên", mỗi học viên một dòng.'],
      ['Bắt buộc có Họ tên. Ngày sinh theo dạng dd/mm/yyyy.'],
      ['Nếu nhập phụ huynh thì cần cả tên và số điện thoại.'],
      [
        'Ví dụ: HS001 | Nguyễn Văn An | 15/08/2014 | Nguyễn Văn Bình | 0912345678 | Bố',
      ],
    ]);

    return Buffer.from(await workbook.xlsx.writeBuffer());
  }
}
