import { Injectable, NotFoundException } from '@nestjs/common';
import { Workbook } from 'exceljs';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../../storage/storage.service';

const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;
const REPORT_CONTENT_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

@Injectable()
export class ReportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  listReports() {
    return this.prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async exportReport() {
    const rows = this.sampleRows();

    const workbook = new Workbook();
    const sheet = workbook.addWorksheet('Report');
    sheet.columns = [
      { header: 'ID', key: 'id', width: 20 },
      { header: 'Name', key: 'name', width: 24 },
      { header: 'Value', key: 'value', width: 12 },
    ];
    sheet.addRows(rows);

    const arrayBuffer = await workbook.xlsx.writeBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const key = `reports/report-${Date.now()}.xlsx`;

    const uploadMeta = await this.storage.uploadBuffer({
      key,
      buffer,
      contentType: REPORT_CONTENT_TYPE,
    });

    const expiresAt = new Date(Date.now() + NINETY_DAYS_MS);

    const report = await this.prisma.report.create({
      data: {
        type: 'sample',
        payload: rows as unknown as object,
        storageKey: uploadMeta.key,
        bucket: uploadMeta.bucket,
        contentType: uploadMeta.contentType,
        size: uploadMeta.size,
        expiresAt,
      },
    });

    const presignedUrl = await this.storage.presign(uploadMeta.key);

    return { report, presignedUrl };
  }

  async presignReport(reportId: string) {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
    });
    if (!report) {
      throw new NotFoundException('Report not found');
    }
    if (!report.storageKey) {
      throw new NotFoundException('Report has no stored file');
    }
    if (report.expiresAt && report.expiresAt.getTime() < Date.now()) {
      throw new NotFoundException('Report has expired');
    }
    const url = await this.storage.presign(report.storageKey);
    return { report, url };
  }

  private sampleRows() {
    return [
      { id: 'item-1', name: 'Sample A', value: 100 },
      { id: 'item-2', name: 'Sample B', value: 200 },
      { id: 'item-3', name: 'Sample C', value: 300 },
    ];
  }
}
