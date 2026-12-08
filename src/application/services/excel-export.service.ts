import ExcelJS from 'exceljs';
import { Bet } from '../../domain/entities/Bet.entity';

const formatSequentialNumber = (num: number): string => {
  return num < 10 ? `0${num}` : `${num}`;
};

const formatPlayerNameForDisplay = (playerName: string): string => {
  const trimmed = playerName.trim();
  const match = trimmed.match(/^(.+?)\s+(\d+)$/);

  if (match) {
    const baseName = match[1].trim();
    const number = parseInt(match[2], 10);
    return `${baseName} ${formatSequentialNumber(number)}`;
  }

  return trimmed;
};

const columnLetter = (colIndex: number): string => {
  let letter = '';
  let n = colIndex;
  while (n > 0) {
    const rem = (n - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    n = Math.floor((n - 1) / 26);
  }
  return letter;
};

const getSiglaForBet = (
  gameType: Bet['gameType'],
  megaSigla: string,
  quinaSigla: string,
  mega15Sigla: string
): string => {
  if (gameType === 'Mega') return megaSigla;
  if (gameType === 'Mega15') return mega15Sigla;
  return quinaSigla;
};

const getMaxForGameType = (gameType: Bet['gameType']): number => {
  return gameType === 'Quina' ? 80 : 60;
};

const buildValidationFormula = (rowNum: number, numberColumns: number, maxNumber: number): string => {
  const firstNumberCol = 3;
  const lastNumberCol = 2 + numberColumns;
  const firstLetter = columnLetter(firstNumberCol);
  const lastLetter = columnLetter(lastNumberCol);

  const ascendingParts: string[] = [`${firstLetter}${rowNum}<1`];
  for (let col = firstNumberCol + 1; col <= lastNumberCol; col++) {
    const prev = columnLetter(col - 1);
    const curr = columnLetter(col);
    ascendingParts.push(`${curr}${rowNum}<=${prev}${rowNum}`);
  }
  ascendingParts.push(`${lastLetter}${rowNum}>${maxNumber}`);

  return `IF(B${rowNum}="","",IF(OR(${ascendingParts.join(',')}),"Corrigir Números","Aposta Ok"))`;
};

export const generateExcel = (
  bets: Bet[],
  megaSigla: string,
  quinaSigla: string,
  mega15Sigla: string
): Promise<Buffer> => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Apostas');

  if (bets.length === 0) {
    return workbook.xlsx.writeBuffer().then((buffer) => Buffer.from(buffer));
  }

  const hasMega15 = bets.some((bet) => bet.gameType === 'Mega15');
  const numberColumns = hasMega15 ? 15 : 10;
  const validationCol = 3 + numberColumns;
  const paymentCol = 4 + numberColumns;
  const lastCol = paymentCol;
  const lastRow = bets.length + 1;

  const defaultFont = { name: 'Calibri', size: 11, bold: true };
  const defaultAlignment = { horizontal: 'center' as const, vertical: 'middle' as const };
  const redFont = { ...defaultFont, color: { argb: 'FFFF0000' } };
  const defaultBorder = {
    top: { style: 'thin' as const },
    left: { style: 'thin' as const },
    bottom: { style: 'thin' as const },
    right: { style: 'thin' as const },
  };

  const headerRow = worksheet.getRow(1);
  headerRow.getCell(1).value = '#';
  headerRow.getCell(2).value = 'Nome';
  for (let i = 1; i <= numberColumns; i++) {
    headerRow.getCell(i + 2).value = i.toString().padStart(2, '0');
  }
  headerRow.getCell(paymentCol).value = 'Pagamento';

  headerRow.font = defaultFont;
  headerRow.alignment = defaultAlignment;
  headerRow.eachCell((cell) => {
    cell.border = defaultBorder;
  });

  for (let i = 0; i < bets.length; i++) {
    const bet = bets[i];
    const rowNum = i + 2;
    const row = worksheet.getRow(rowNum);

    row.getCell(1).value = i + 1;
    const currentSigla = getSiglaForBet(bet.gameType, megaSigla, quinaSigla, mega15Sigla);
    const formattedPlayerName = formatPlayerNameForDisplay(bet.playerName);
    row.getCell(2).value = `${currentSigla} ${formattedPlayerName.toUpperCase()}`.trim();

    for (let j = 0; j < numberColumns; j++) {
      const number = bet.selectedNumbers[j];
      const cell = row.getCell(j + 3);
      if (number) {
        cell.value = number;
        cell.numFmt = '00';
      } else {
        cell.value = '';
      }
    }

    const maxNumber = getMaxForGameType(bet.gameType);
    row.getCell(validationCol).value = {
      formula: buildValidationFormula(rowNum, numberColumns, maxNumber),
    };
    row.getCell(paymentCol).value = bet.isPaid ? 'PAGO' : '';
    row.font = defaultFont;
    row.alignment = defaultAlignment;
    row.eachCell((cell) => {
      cell.border = defaultBorder;
    });

    row.getCell(1).font = redFont;
    row.getCell(2).alignment = { horizontal: 'left', vertical: 'middle' };

    if (bet.isPaid) {
      row.getCell(paymentCol).font = redFont;
    }
  }

  for (let col = 1; col <= lastCol; col++) {
    let maxLength = 0;
    const column = worksheet.getColumn(col);

    const headerCell = worksheet.getCell(1, col);
    const headerValue = headerCell.value?.toString() || '';
    if (headerValue.length > maxLength) {
      maxLength = headerValue.length;
    }

    const sampleSize = Math.min(bets.length, 100);
    const step = Math.max(1, Math.floor(bets.length / sampleSize));

    for (let i = 0; i < bets.length; i += step) {
      const cell = worksheet.getCell(i + 2, col);
      const cellValue = cell.value?.toString() || '';
      if (cellValue.length > maxLength) {
        maxLength = cellValue.length;
      }
    }

    if (maxLength > 0) {
      column.width = Math.min(maxLength + 2, 50);
    }
  }

  const validationLetter = columnLetter(validationCol);
  const validationRange = `${validationLetter}2:${validationLetter}${lastRow}`;
  worksheet.addConditionalFormatting({
    ref: validationRange,
    rules: [
      {
        type: 'cellIs',
        operator: 'equal',
        formulae: ['"Aposta Ok"'],
        priority: 1,
        style: {
          fill: {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF70AD47' },
          },
        },
      },
      {
        type: 'cellIs',
        operator: 'equal',
        formulae: ['"Corrigir Números"'],
        priority: 2,
        style: {
          fill: {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFFC7CE' },
          },
        },
      },
    ],
  });

  return workbook.xlsx.writeBuffer().then((buffer) => Buffer.from(buffer));
};
