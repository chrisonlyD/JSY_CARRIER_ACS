<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" label-width="80px">
      <el-form-item label="包材商名称">
        <el-input v-model="queryParams.customerName" placeholder="请输入包材商名称" clearable />
      </el-form-item>
      <el-form-item label="包材名称">
        <el-input v-model="queryParams.packagingMaterialName" placeholder="请输入包材名称" clearable />
      </el-form-item>
      <el-form-item label="订单号">
        <el-input v-model="queryParams.purchaseOrderCode" placeholder="请输入订单号" clearable />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" @click="handleQuery">查询</el-button>
        <el-button icon="el-icon-refresh" @click="resetQuery">重置</el-button>
        <!-- <el-button type="primary" icon="el-icon-plus" @click="handleAdd">新增订单</el-button> -->
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <!--      <el-col :span="1.5">-->
      <!--        <el-button-->
      <!--          type="primary"-->
      <!--          plain-->
      <!--          icon="el-icon-plus"-->
      <!--          size="mini"-->
      <!--          @click="handleAdd"-->
      <!--        >新增</el-button>-->
      <!--      </el-col>-->
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table :data="orderList" v-loading="loading" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="序号" align="center" type="index" width="50" />
<!--      <el-table-column label="要货订单号" align="center" prop="needOrderCode" :show-overflow-tooltip="true" width="150">-->
<!--        <template slot-scope="scope">-->
<!--          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="text-decoration:underline;">-->
<!--            {{ scope.row.needOrderCode }}-->
<!--          </a>-->
<!--        </template>-->
<!--      </el-table-column>-->
      <el-table-column label="采购订单号" align="center" prop="purchaseOrderCode" :show-overflow-tooltip="true" width="150" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="text-decoration:underline;">
            {{ scope.row.purchaseOrderCode }}
          </a>
        </template>
      </el-table-column>
      <el-table-column label="包材商Code" prop="customerCode" :show-overflow-tooltip="true" align="center" />
      <el-table-column label="包材商名称" prop="customerName" :show-overflow-tooltip="true" align="center" />
      <el-table-column label="来源系统" prop="systemSource" :show-overflow-tooltip="true" align="center" />
      <el-table-column label="包材code" prop="packagingMaterialCode" :show-overflow-tooltip="true" align="center" />
      <el-table-column label="包材name" prop="packagingMaterialName" :show-overflow-tooltip="true" align="center" />
      <el-table-column label="要货包材数量" prop="packagingMaterialQty" :show-overflow-tooltip="true" align="center" />
      <el-table-column label="采购时间" prop="purchaseTime" align="center" width="150"/>
      <el-table-column label="备注" prop="remark" :show-overflow-tooltip="true" />
<!--      <el-table-column label="操作" width="180">-->
<!--        <template slot-scope="scope">-->
<!--          <el-button size="mini" @click="handleUpdate(scope.row)">修改</el-button>-->
<!--          <el-button size="mini" type="danger" @click="handleDelete(scope.row.id)">删除</el-button>-->
<!--        </template>-->
<!--      </el-table-column>-->
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <el-dialog :title="dialogTitle" :visible.sync="open" width="60%" append-to-body :close-on-click-modal="false">
      <el-form :model="form" :rules="rules" ref="form" label-width="120px">

        <el-row>
          <el-col :span="12">
        <el-form-item label="采购订单号" prop="purchaseOrderCode">
          <el-input v-model="form.purchaseOrderCode" disabled/>
        </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="接收时间" prop="createTime">
              <el-date-picker v-model="form.createTime" type="datetime" disabled style="width: 100%"/>
            </el-form-item>
          </el-col>

        </el-row>

        <el-row>
          <el-col :span="12">
        <el-form-item label="包材商Code" prop="customerCode">
          <el-input v-model="form.customerCode" disabled/>
        </el-form-item>
          </el-col>
          <el-col :span="12">
        <el-form-item label="包材商名称" prop="customerName">
          <el-input v-model="form.customerName" disabled/>
        </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="包材Code" prop="packagingMaterialCode">
              <el-input v-model="form.packagingMaterialCode" disabled/>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="包材名称" prop="packagingMaterialName">
              <el-input v-model="form.packagingMaterialName" disabled/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="采购时间" prop="purchaseTime">
              <el-date-picker v-model="form.purchaseTime" type="datetime" disabled style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
        <el-form-item label="要货包材数量" prop="packagingMaterialQty">
          <el-input-number v-model="form.packagingMaterialQty" :min="1" style="width: 100%" disabled/>
        </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="来源系统" prop="systemSource">
              <el-input v-model="form.systemSource" disabled/>
            </el-form-item>
          </el-col>

          <el-col :span="12">
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="无备注" disabled/>
        </el-form-item>
          </el-col>
        </el-row>
      </el-form>

<!--      <span slot="footer" class="dialog-footer">-->
<!--        <el-button @click="open = false">取 消</el-button>-->
<!--        <el-button type="primary" @click="submitForm">确 定</el-button>-->
<!--      </span>-->
    </el-dialog>
  </div>
</template>

<script>
import {
  listPurchaseOrders,
  addPurchaseOrder,
  updatePurchaseOrder,
  deletePurchaseOrder,
  getPurchaseOrder
} from "@/api/system/tbApiJsyPurchaseOrder";
import {getNeedInform} from "@/api/system/needInForm/needInform";

export default {
  name: "PurchaseOrder",
  data() {
    return {
      loading: false,
      total: 0,
      orderList: [],
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        customerName: null,
        packagingMaterialName: null,
        purchaseOrderCode: null,
      },
      form: {},
      rules: {
        purchase_order_code: [{ required: true, message: "请输入采购订单号", trigger: "blur" }],
        purchase_time: [{ required: true, message: "请选择采购时间", trigger: "change" }],
        customer_code: [{ required: true, message: "请输入包材商Code", trigger: "blur" }],
        customer_name: [{ required: true, message: "请输入包材商名称", trigger: "blur" }],
        system_source: [{ required: true, message: "请输入来源系统", trigger: "blur" }],
        packaging_material_code: [{ required: true, message: "请输入包材code", trigger: "blur" }],
        packaging_material_name: [{ required: true, message: "请输入包材name", trigger: "blur" }],
        packaging_material_qty: [{ required: true, message: "请输入要货包材数量", trigger: "blur" }],
      },
      open: false,
      dialogTitle: "",
    };
  },
  methods: {
    // 表单重置
    reset() {
      this.form = {
        id: undefined,
        purchaseOrderCode: undefined,
        purchaseTime: undefined,
        customerCode: undefined,
        customerName: undefined,
        systemSource: undefined,
        packagingMaterialCode: undefined,
        packagingMaterialName: undefined,
        packagingMaterialQty: undefined,
        remark: undefined,
      };
      this.resetForm("form");
    },
    getList() {
      this.loading = true;
      listPurchaseOrders(this.queryParams).then(response => {
        this.orderList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams = {
        pageNum: 1,
        pageSize: 10,
        customerName: null,
        packagingMaterialName: null,
        purchaseOrderCode: null,
      };
      this.getList();
    },
    handleAdd() {
      this.open = true;
      this.dialogTitle = "新增采购订单";
      this.form = {};
    },
    handleUpdate(row) {
      this.reset();
      const id = row.id;
      getPurchaseOrder(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "查看采购订单";
      });
    },
    handleDelete(id) {
      this.$confirm("确定删除该订单吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        deletePurchaseOrder(id).then(() => {
          this.$message.success("删除成功");
          this.getList();
        });
      });
    },
    submitForm() {
      this.$refs.form.validate(valid => {
        if (valid) {
          if (this.form.id) {
            updatePurchaseOrder(this.form).then(() => {
              this.$message.success("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addPurchaseOrder(this.form).then(() => {
              this.$message.success("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/jsy/purchaseOrder/export', {
        ...this.queryParams
      }, `采购订单_${new Date().getTime()}.xlsx`);
    },
  },
  created() {
    this.getList();
  },

};
</script>
