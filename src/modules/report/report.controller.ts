import { Controller, Get, Param } from '@nestjs/common';
import { ReportService } from './report.service';

@Controller('reports')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Get()
  listReports() {
    return this.reportService.listReports();
  }

  @Get('export')
  exportReport() {
    return this.reportService.exportReport();
  }

  @Get(':id/download')
  downloadReport(@Param('id') id: string) {
    return this.reportService.presignReport(id);
  }
}

