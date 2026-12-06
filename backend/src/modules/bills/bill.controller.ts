import { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { BillSummaryQuery, GetBillsQuery } from './bill.schema';
import * as billService from './bill.service';

export async function listBillsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const bills = await billService.listBills(
      req.user!.id,
      req.query as unknown as GetBillsQuery
    );
    sendSuccess(res, {
      statusCode: 200,
      data: bills,
      message: 'Bills retrieved',
    });
  } catch (err) {
    next(err);
  }
}

export async function createBillController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const bill = await billService.createBill(req.user!.id, req.body);
    sendSuccess(res, {
      statusCode: 201,
      data: bill,
      message: 'Bill created successfully',
    });
  } catch (err) {
    next(err);
  }
}

export async function updateBillController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const bill = await billService.updateBill(req.user!.id, req.params.id, req.body);
    sendSuccess(res, {
      statusCode: 200,
      data: bill,
      message: 'Bill updated successfully',
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteBillController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await billService.deleteBill(req.user!.id, req.params.id);
    sendSuccess(res, {
      statusCode: 200,
      data: null,
      message: 'Bill deleted successfully',
    });
  } catch (err) {
    next(err);
  }
}

export async function payBillController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await billService.payBill(req.user!.id, req.params.id);
    sendSuccess(res, {
      statusCode: 200,
      data: result,
      message: 'Bill marked as paid',
    });
  } catch (err) {
    next(err);
  }
}

export async function unpayBillController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await billService.unpayBill(req.user!.id, req.params.id);
    sendSuccess(res, {
      statusCode: 200,
      data: result,
      message: 'Bill payment reverted to pending',
    });
  } catch (err) {
    next(err);
  }
}

export async function getSummaryController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const summary = await billService.getSummary(
      req.user!.id,
      req.query as unknown as BillSummaryQuery
    );
    sendSuccess(res, {
      statusCode: 200,
      data: summary,
      message: 'Monthly summary retrieved',
    });
  } catch (err) {
    next(err);
  }
}
