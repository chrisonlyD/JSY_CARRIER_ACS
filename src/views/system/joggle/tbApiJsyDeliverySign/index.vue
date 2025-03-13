<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" label-width="80px">
      <el-form-item label="送货单">
        <el-input v-model="queryParams.deliveryCode" placeholder="请输入送货单" clearable />
      </el-form-item>
      <el-form-item label="送货包材商名称" label-width="150">
        <el-input v-model="queryParams.customerName" placeholder="请输入送货包材商名称" clearable />
      </el-form-item>
      <el-form-item label="签收酒厂名称" label-width="150">
        <el-input v-model="queryParams.wineryName" placeholder="请输入签收酒厂名称" clearable />
      </el-form-item>
      <el-form-item label="签收类型">
        <el-select v-model="queryParams.signType" placeholder="请选择签收类型">
          <el-option label="送货" value="0" />
          <el-option label="签收" value="1" />
          <el-option label="退货" value="2" />
          <el-option label="拒签" value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" @click="handleQuery">查询</el-button>
        <el-button icon="el-icon-refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table :data="deliveryList" v-loading="loading" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" />
      <el-table-column label="序号" align="center" type="index" width="50" />
      <el-table-column label="送货单" prop="deliveryCode" :show-overflow-tooltip="true" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="text-decoration:underline;">
            {{scope.row.deliveryCode}}
          </a>
        </template>
      </el-table-column>
      <el-table-column label="包材商code" prop="customerCode" :show-overflow-tooltip="true" align="center" />
      <el-table-column label="包材商名称" prop="customerName" :show-overflow-tooltip="true" align="center"/>
      <el-table-column label="签收酒厂code" prop="wineryCode" :show-overflow-tooltip="true" align="center"/>
      <el-table-column label="签收酒厂名称" prop="wineryName" :show-overflow-tooltip="true" align="center"/>
      <el-table-column label="送货单来源系统" prop="systemSource" :show-overflow-tooltip="true" align="center"/>
      <el-table-column label="签收类型" prop="signType" :show-overflow-tooltip="true" :formatter="formatSignType" align="center"/>
      <el-table-column label="备注" prop="remark" :show-overflow-tooltip="true" />
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改对话框 -->
    <el-dialog :title="dialogTitle" :visible.sync="open" width="60%" append-to-body :close-on-click-modal="false"  @submit.native.prevent>
      <el-form :model="form" :rules="rules" ref="form" label-width="120px">
        <el-row>
          <el-col :span="12">
        <el-form-item label="送货单" prop="deliveryCode" label-width="120px">
          <el-input v-model="form.deliveryCode" disabled/>
        </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="内向交货单号" prop="inDeliveryCode" label-width="120px">
              <el-input v-model="form.inDeliveryCode" disabled/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="内向交货单行号" prop="inDeliveryLine" label-width="120px">
              <el-input v-model="form.inDeliveryLine" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="签收类型" prop="signType" label-width="120px" >
              <el-input :value="getSignTypeText(form.signType)" disabled />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="包材商code" prop="customerCode" label-width="120px">
              <el-input v-model="form.customerCode" disabled/>
            </el-form-item>
          </el-col>

          <el-col :span="12">
        <el-form-item label="包材商名称" prop="customerName" label-width="120px">
          <el-input v-model="form.customerName" disabled/>
        </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="签收酒厂code" prop="wineryCode"  label-width="120px">
              <el-input v-model="form.wineryCode" disabled/>
            </el-form-item>
          </el-col>

          <el-col :span="12">
        <el-form-item label="签收酒厂名称" prop="wineryName" label-width="120px">
          <el-input v-model="form.wineryName" disabled/>
        </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="送货单来源系统" prop="systemSource" label-width="120px">
              <el-input v-model="form.systemSource" disabled/>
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
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" type="textarea" placeholder="无备注" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-row>
              <el-col :span="24">
                <!--                <el-button  type="primary" v-if="addMaterialFlag" icon="el-icon-circle-plus-outline" size="mini" @click="handleAddMaterial" :disabled="multiple3">添加物料</el-button>-->
                <!--                <el-button  type="primary" v-if="deleteMaterialFlag" icon="el-icon-remove-outline" size="mini" @click="handleDelete2" :disabled="multiple2">删除物料</el-button>-->
                <!-- <el-divider style="margin: 0px;"></el-divider> -->
              </el-col>
            </el-row>
            <el-table border :data="form.list" v-loading="loading" :key="tableKey"  height="300">
              <el-table-column label="序号" align="center" type="index" width="50" />
              <el-table-column label="送货单code" key="deliveryDetailCode" prop="deliveryDetailCode" :show-overflow-tooltip="true" min-width="150px" align="center"/>
              <el-table-column label="物料code" key="materialCode" prop="materialCode" :show-overflow-tooltip="true" min-width="75px" align="center" />
              <el-table-column label="物料名称" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="200px" align="center"/>
              <el-table-column label="送货数量" key="deliveryNum" prop="deliveryNum" :show-overflow-tooltip="true" min-width="70px" align="center"/>
              <el-table-column label="签收数量" key="signNum" prop="signNum" :show-overflow-tooltip="true" min-width="70px" align="center"/>
              <el-table-column label="拒签数量" key="visaRejection" prop="visaRejection" :show-overflow-tooltip="true" min-width="70px" align="center"/>
              <el-table-column label="备注" key="remark" prop="remark" :show-overflow-tooltip="true" min-width="120px" align="center"/>
            </el-table>
          </el-col>
        </el-row>


      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import {
  listDeliverySigns,
  getDeliverySign
} from "@/api/system/tbApiJsyDeliverySign";

export default {
  name: "DeliverySign",
  data() {
    return {
      //表格刷新key
      tableKey: 0,
      loading: false,
      total: 0,
      deliveryList: [],
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        deliveryCode: null,
        customerName: null,
        wineryName: null,
        signType: null,
      },
      form: {
        list: [],
      },
      rules: {
        delivery_code: [{required: true, message: "请输入送货单", trigger: "blur"}],
        customer_name: [{required: true, message: "请输入送货包材商名称", trigger: "blur"}],
        winery_name: [{required: true, message: "请输入签收酒厂名称", trigger: "blur"}],
        sign_type: [{required: true, message: "请选择签收类型", trigger: "change"}],
      },
      open: false,
      dialogTitle: "",
    };
  },
  methods: {
    // 获取签收类型
    getSignTypeText(value) {
      const signTypeMap = {
        0: '送货',
        1: '签收',
        2: '退货',
        3: '拒签'
      };
      return signTypeMap[value] || '未知';
    },
    // 格式化签收类型
    formatSignType(row, column, cellValue) {
      const signTypeMap = {
        0: '送货',
        1: '签收',
        2: '退货',
        3: '拒签'
      };
      return signTypeMap[cellValue] || '未知';
    },
    getList() {
      this.loading = true;
      listDeliverySigns(this.queryParams).then(response => {
        this.deliveryList = response.rows;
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
        deliveryCode: null,
        customerName: null,
        wineryName: null,
        signType: null,
      };
      this.getList();
    },
    handleUpdate(row) {
      const id = row.id;
      getDeliverySign(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.dialogTitle = "查看送货单";
      });
    },
  },
  created() {
    this.getList();
  },
};
</script>
