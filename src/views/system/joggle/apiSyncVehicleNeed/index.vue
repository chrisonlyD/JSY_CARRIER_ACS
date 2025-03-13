<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="领用订单号" prop="receiveOrderId" label-width="100px">
        <el-input v-model="queryParams.receiveOrderId" placeholder="领用订单号" clearable style="width: 150px"
                  @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" icon="el-icon-remove-outline" size="mini" @click="handleSyncToCms()"
                   :disabled="multiple" :loading="syncLoading">同步到CMS</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="vehicleNeedList" @selection-change="handleSelectionChange">
       <el-table-column type="selection" align="center" />
      <el-table-column label="序号" align="center" type="index" show-overflow-tooltip/>
      <el-table-column label="领用单号" align="center" prop="receiveOrderId" show-overflow-tooltip>
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
             style="font-style:italic;text-decoration:underline;">{{ scope.row.receiveOrderId }}</a>
        </template>
      </el-table-column>
      <el-table-column label="仓库地点" align="center" prop="stockLocation" show-overflow-tooltip/>
      <el-table-column label="仓库地点名称" align="center" prop="stockLocationName" show-overflow-tooltip/>
      <el-table-column label="CMS同步状态" align="center" prop="cmsSyncStatus" show-overflow-tooltip>
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_vehicle_syncstatus" :value="scope.row.cmsSyncStatus" />
        </template>
      </el-table-column>
      <el-table-column label="CMS实际出库" align="center" prop="vehicleOrderCode" show-overflow-tooltip>
        <template slot-scope="scope">
          <a v-if="scope.row.actualOutList && scope.row.actualOutList.length > 0"
             href="javascript:void(0);" @click="handleActualOut(scope.row)"
             style="font-style:italic;text-decoration:underline;">{{ scope.row.actualOutList[0].vehicleOrderCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="TMS同步状态" align="center" prop="tmsSyncStatus" show-overflow-tooltip>
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_vehicle_syncstatus" :value="scope.row.tmsSyncStatus" />
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
                @pagination="getList" />

    <!-- 添加或修改物料需求单对象对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="65%" append-to-body align="center"
               :close-on-click-modal="false" @close="cancel();releaseClash()" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if="addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm" :loading ="disOrde">生成载具需求单</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-delete" size="mini"
                     @click="handleDelete">删除</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="open=false">关闭</el-button>
          <el-divider style="margin: 0;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="row" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="领用订单号" prop="receiveOrderId" label-width="120px">
              <el-input v-model="row.receiveOrderId" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="库存地点" prop="stockLocation" label-width="120px">
              <el-select v-model="row.stockLocation" style="width:100%" @change="stockLocationChange">
                <el-option key=""       label="请选择"         value="" />
                <el-option v-for="item in stockLocationList" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-button type="primary" icon="el-icon-circle-plus-outline" size="mini" @click="handleAddMaterial">添加物料</el-button>
            <el-button type="primary" icon="el-icon-remove-outline" size="mini" @click="handleDelete2()"
                       :disabled="multiple2">删除物料</el-button>
          </el-col>
        </el-row>
        <el-table border :data="row.list" v-loading="loadingDetail" height="300" style="margin-top: 10px;"
                  @selection-change="handMaterial2">
          <el-table-column type="selection" min-width="55" align="center" fixed="left"/>
          <el-table-column type="index" label="序号" min-width="55" align="center"/>
          <el-table-column label="物料编码" align="center" key="materialCode" prop="materialCode" show-overflow-tooltip />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" show-overflow-tooltip />
          <el-table-column label="需求数量" align="center" key="qty" prop="qty"/>
        </el-table>
      </el-form>
      <br>
    </el-dialog>
    <!-- 查看实际出库信息对话框 -->
    <el-dialog center :title="title" :visible.sync="openActualOut" width="65%" append-to-body align="center"
               :close-on-click-modal="false" @close="openActualOut = false" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button type="primary" icon="el-icon-close" size="mini" @click="openActualOut = false">关闭</el-button>
          <el-divider style="margin: 0;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="row" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="领用订单号" prop="receiveOrderId" label-width="120px">
              <el-input v-model="row.receiveOrderId" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="库存地点" prop="stockLocation" label-width="120px">
              <el-select v-model="row.stockLocation" style="width:100%" @change="stockLocationChange" disabled>
                <el-option key=""       label="请选择"         value="" />
                <el-option v-for="item in stockLocationList" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-table border :data="row.actualOutList" height="300" style="margin-top: 10px;">
          <el-table-column type="index" label="序号" min-width="55" align="center"/>
          <el-table-column label="载具NO" align="center" key="vehicleCode" prop="vehicleCode" show-overflow-tooltip />
          <el-table-column label="载具名称" align="center" key="vehicleName" prop="vehicleName" show-overflow-tooltip />
          <el-table-column label="载具数量" align="center" key="vehicleQty" prop="vehicleQty"/>
        </el-table>
      </el-form>
      <br>
    </el-dialog>
    <!-- 新增页面添加物料按钮弹出框 -->
    <el-dialog center :title="titleMaterial" :visible.sync="openMaterial" width="65%" append-to-body align="center"
               :close-on-click-modal="false" @close="cancelMaterial" @submit.native.prevent>

      <el-form :model="queryParamsMaterialCode" size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormMaterial" size="mini" icon="el-icon-circle-check">确 定 </el-button>
        </el-form-item>
        <el-form-item label="物料编码:" >
          <el-input v-model="MaterialCode" placeholder="物料编码" clearable
                    @keyup.enter.native="handleQueryMaterial" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryMaterial">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryMaterial">重置</el-button>
        </el-form-item>

      </el-form>
      <el-table border :data="vehicleList" v-loading="loadingTable" height="480" :row-key="getrowkeys"  ref="table">
        <el-table-column type="index" label="序号" min-width="55" align="center" />
        <el-table-column label="物料编码" align="center" key="MaterialCode" prop="MaterialCode" show-overflow-tooltip />
        <el-table-column label="物料名称" align="center" key="MaterialName" prop="MaterialName" show-overflow-tooltip />
        <el-table-column label="库存地点" align="center" key="StockLocation" prop="StockLocation" show-overflow-tooltip />
        <el-table-column label="库存数量" align="center" key="Qty" prop="Qty" show-overflow-tooltip />
        <el-table-column label="单位" align="center" key="Unit" prop="Unit" show-overflow-tooltip />
        <el-table-column label="需求数量" align="center" key="demandNum" prop="demandNum" show-overflow-tooltip>
          <template slot-scope="scope">
            <el-input v-model="scope.row.demandNum" maxlength="10" type="text" size="small"
                      placeholder="请输入整数" required />
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>
<script>
import {
  getVehicleNeedList,
  getVehicleList,
  updateVehicleNeed,
  addVehicleNeed,
  syncToCms,
  deleteVehicleNeed
} from "@/api/system/apiVehicleNeed";
import { getCustomerCodeSelect, getDemandNo, getDemandDList,SelectionChangeMaterial } from "@/api/system/sale/demand";
import { selectAllByTemplateCode,selectMaterialTemplate} from "@/api/system/groupTemplate"
import {releaseClash, verifyClash} from "../../../../api/system/utils/utilsController";
export default {
  name: "Order",
  dicts: ['sys_normal_disable', 'sale_order_type', 'sale_order_level', 'sale_order_billstatus', 'sale_order_fromtype', 'tb_vehicle_syncstatus'],
  data() {
    return {
      redisClashKey: 'logistics_sale_order',//用于验证单据被多个用户并发操作
      currBusiBillCode: '',//当前选择的业务单据号
      releaseBusiBillCode: '',//要释放的业务单据号
      clashedBusiBillCode: '',//检查到已冲突的单据号

      syncLoading: false,
      // 当前行
      row: {},
      // 空载具列表
      vehicleList: [],
      // 添加物料查询条件
      MaterialCode: "",
      aaflag: true,
      addFlagIsShow1: true,
      //新增页面添加物料模板
      totalGroupTemplate: 0,
      // 采购申请单表格
      groupTemplateList: [],
      //是否显示新增页面物料模板弹出层
      openGroupTemplate: false,
      //新增页面物料模板弹出层标题
      titleGroupTemplate: "",
      pagelist: [],
      materialButten: false,
      loadingTable4: true,
      billStatus: null,
      currentDataId: null,
      addFlag: false,
      showFlag: false,
      dateRange: [],
      disOrde: false,
      // 遮罩层
      loading: true,
      //新增页面添加物料弹出框遮罩层
      loadingTable: true,
      loadingDetail: false,
      materialList: [],
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 非多个禁用
      multiple1: true,
      // 非多个禁用
      multiple2: true,
      multiple3: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      //新增页面添加物料弹出库总条数
      totalMaterial: 0,
      // 物料需求单对象表格数据
      vehicleNeedList: [],
      // 是否显示新增页面添加物料弹出层
      openMaterial: false,
      // 新增页面添加物料弹出层标题
      titleMaterial: "",
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询企业NO下拉框
      customerList: [],
      // 查询需求单下拉框
      saleDemandList: [],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        receiveOrderId: '',
      },
      //新增页面添加物料模板弹出参数
      queryParamsGroupTemplate: {
        pageNum: 1,
        pageSize: 10,
        templateTitle: null,

      },
      //新增页面添加物料弹出库参数
      queryParamsMaterialCode: {
        pageNum: 1,
        pageSize: 10,
        materialName: null,
      },
      //修改时的回显
      materialPricesList: {
        ids: [],
        customerCode: null,
        orderType: null,
      },
      // 表单参数
      form: {
        arriveTime: null,
        multipleSelection: [],
      },
      // 表单校验
      rules: {
        stockLocation: [
          {required: true, message: "请选择库存地点", trigger: "blur"}
        ],
      },
      stockLocationList: [
        {label: "库外暂存区", value: "LTK-KW"},
        {label: "共缘服务中心", value: "ICS-GC"},
        {label: "供应商仓库", value: "GYS-DD"},
        {label: "南厂区包装车间", value: "BZ-CX"},
        {label: "包材立体库", value: "LTK-PM"},
        {label: "其他部门地点", value: "BM-DD"},
        {label: "成品立体库", value: "LTK-FG"},
        {label: "空瓶周转车间", value: "LTK-KP"}
      ],
      // 实际出库信息弹窗
      openActualOut: false,
    };
  },
  created() {
    this.getList();
  },
  destroyed() {
    //释放单据号
    this.releaseClash();
  },
  methods: {
    async handleSyncToCms() {
      if (this.ids.length > 1) {
        this.$modal.msgError("同时只能处理一条单据");
        return
      }
      try {
        await this.$modal.confirm('是否确认同步到CMS');
      } catch (error) {
        return;
      }
      const id = this.ids[0];
      const row = this.vehicleNeedList.find(item => item.id === id);
      if (row.cmsSyncStatus === '1') {
        this.$modal.msgError("该单据已同步到CMS");
        return;
      }
      const body = {
        "ReceiveOrderID": row.receiveOrderId,
        "StockLocation": row.stockLocation,
        "StockLocationName": this.stockLocationList.find(item => item.value === row.stockLocation).label,
        "Line": row.list.map(item => ({
          "ReceiveOrderIDLine": item.receiveOrderIdLine,
          "MaterialCode": item.materialCode,
          "MaterialName": item.materialName,
          "Qty": item.qty,
        }))
      }
      this.syncLoading = true;
      syncToCms(body).then(response => {
        this.$modal.msgSuccess("同步成功");
        this.getList();
      }).finally(() => {
        this.syncLoading = false;
      })
    },
    stockLocationChange() {
      this.row.list = []
    },
    getrowkeys(row) {
      return row.id
    },
    /** 查询载具需求单对象列表 */
    getList() {
      this.loading = true;
      getVehicleNeedList(this.addDateRange(this.queryParams)).then(response => {
        this.vehicleNeedList = response.rows;
        this.total = response.total;
      }).finally(() => {
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.aaflag = true
      this.open = false;
      this.reset();
      this.multiple3 = true;
      this.saleDemandList = [];
      this.materialButten = false;
    },
    cancelMaterial() {
      this.openMaterial = false;
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;

    },
    // 表单重置
    reset() {
      this.row = {};
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.addFlagIsShow1 = true;
      this.addFlag = true;
      this.showFlag = false;
      this.open = true;
      this.title = "新增载具需求单";
      //回显下一个会生成的订单编号
      this.row.receiveOrderId = '自动生成'
    },
    /** 修改按钮操作 */
    async handleUpdate(row) {
/*
      //////////////释放上一个单据 Start//////////////////
      await this.releaseClash(this.releaseBusiBillCode);
      let verifyFlag = await this.verifyClashMth(row.saleOrderCode);
      //
      if (!verifyFlag) {
        //禁止选择
        this.currBusiBillCode = null;
        return;
      }
      //////////////释放上一个单据 End//////////////////
*/
      this.addFlagIsShow1 = false;
      this.saleDemandList = [];
      this.addFlag = false;
      this.showFlag = true;
      this.multiple3 = false; // 编辑时可添加物料
      this.reset();
      this.open = true;
      this.title = "修改载具需求单";
      const id = row.id || this.ids
      this.row = JSON.parse(JSON.stringify(row));
      this.billStatus = row.billStatus;
      this.currentDataId = id;
    },
    /** 查看实际出库 */
    async handleActualOut(row) {
      this.openActualOut = true;
      this.title = "实际出库信息";
      this.row = JSON.parse(JSON.stringify(row));
    },
    //新增页面添加物料操作按钮
    async handleAddMaterial() {
      try {
        await this.$refs['form'].validate();
      } catch (error) {
        return;
      }
      this.openMaterial = true;
      this.titleMaterial = "添加物料";
      this.loadingTable = true;
      const requestBody = {
        "StockLocation": this.row.stockLocation,
        "MaterialCode": ""
      }
      await getVehicleList(requestBody).then(response => {
        this.vehicleList = response.data;
      }).finally(() => {
        this.loadingTable = false;
      });
      this.$nextTick(() => {
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    // 查询新增页面添加物料按钮表格中的数据
    handleSelectionChangeMaterial() {
      this.pagelist = [];
      var ids = [];
      for (var i = 0; i < this.form.saleList.length; i++) {
        ids.push(this.form.saleList[i].id)

      }

      if (this.form.orderType != '' && this.form.customerCode != '' && this.form.orderType != null && this.form.customerCode != null) {
        let index = null;
        for (var i = 0; i < this.form.customerCode.length; i++) {
          if (this.form.customerCode[i] == ')') {
            index = i;
          }
        }
        this.queryParamsMaterialCode.ids = ids + '';
        this.queryParamsMaterialCode.customerCode = this.form.customerCode.slice(1, index);
        this.queryParamsMaterialCode.orderType = this.form.orderType;

        this.loadingTable = true;
        SelectionChangeMaterial1(this.queryParamsMaterialCode).then(response => {
          if (response.rows == [] || response.rows.length === 0) {

            var ids = [];
            for (var i = 0; i < this.form.saleList.length; i++) {
              ids.push(this.form.saleList[i].id)
            }
            this.queryParamsMaterialCode.ids = ids + '';
            SelectionChangeMaterial(this.queryParamsMaterialCode).then(r => {
              this.materialList = r.rows;
              this.totalMaterial = r.total;
              this.loadingTable = false;

            });
          } else {
            for (var i = 0; i < response.rows.length; i++) {
              if (response.rows[i].pricePricing == 0) {
                response.rows[i].pricePricing = '';

              }
            }
            this.materialList = response.rows;
            this.totalMaterial = response.total;
            this.loadingTable = false;
          }

        });
      }
    },
    //查询新增页面添加物料按钮表格搜索
    handleQueryMaterial() {
      this.loadingTable = true;
      const requestBody = {
        "StockLocation": this.row.stockLocation,
        "MaterialCode": this.MaterialCode
      }
      getVehicleList(requestBody).then(response => {
        this.vehicleList = response.data;
      }).finally(() => {
        this.loadingTable = false;
      });
      this.$nextTick(() => {
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置新增页面添加物料按钮表格 */
    resetQueryMaterial() {
      this.MaterialCode = "";
      this.handleQueryMaterial();
    },

    /** 验证添加物料按钮表格数据完整性 */
    validateTableData() {
      if (this.form.multipleSelection.length === 0) {
        this.$modal.msgError("请输入指定载具的需求数量");
        return false;
      }
      for (var i = 0; i < this.form.multipleSelection.length; i++) {
        if (this.form.multipleSelection[i].demandNum == null || this.form.multipleSelection[i].demandNum == '') {
          this.$modal.msgError("请填写需求数量,操作失败");
          return false;
        }
        if (this.form.multipleSelection[i].demandNum > this.form.multipleSelection[i].Qty) {
          this.$modal.msgError("需求数量不能大于库存数量");
          return false;
        }
      }
      return true;
    },
    //新增页面添加物料按钮表格数据多选框状态改变
    handMaterial(selection) {
      this.form.multipleSelection = selection;
      this.multiple1 = !selection.length
    },
    //新增页面表格数据多选框内容
    handMaterial2(selection) {
      this.form.multipleSelection2 = selection;
      this.multiple2 = !selection.length
    },
    /** 新增页面添加物料按钮表格确定按钮 */
    submitFormMaterial() {
      this.form.multipleSelection = this.vehicleList.filter(item => item.demandNum !== null && item.demandNum !== '' && item.demandNum !== undefined);
      if (!this.validateTableData()) {
        return;
      }
      for (var i = 0; i < this.form.multipleSelection.length; i++) {
        // 移除已存在的
        this.row.list = this.row.list.filter(item => item.materialCode !== this.form.multipleSelection[i].MaterialCode)
        this.row.list.push({
          "materialCode": this.form.multipleSelection[i].MaterialCode,
          "materialName": this.form.multipleSelection[i].MaterialName,
          "qty": this.form.multipleSelection[i].demandNum,
        });
      }
      this.$modal.msgSuccess("添加物料成功");
      this.MaterialCode = "";
      this.form.multipleSelection = [];
      this.openMaterial = false;

    },
    /** 提交按钮 */
    submitForm() {
      this.disOrde = true;
      this.$refs["form"].validate(valid => {
        this.disOrde = false;
        if (valid) {
          if (this.row.id != null) {
            // 已经同步到CMS的不允许保存修改
            if (this.row.cmsSyncStatus === '1') {
              this.$modal.msgError("该单据已同步到CMS，不能修改");
              return;
            }
            if (!this.validateTableData3()) {
              return;
            }
            updateVehicleNeed(this.row).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.getList();
            });

          } else {
            if (!this.validateTableData2()) {
              // this.disOrde = false;
              return;
            }
            if (this.form.totalMoney == null || this.form.totalMoney == '') {
              this.form.totalMoney = 0
            }
            // 组装其他字段
            this.row.stockLocationName = this.stockLocationList.find(item => item.value === this.row.stockLocation).label;
            for (let i = 0; i < this.row.list.length; i++) {
              this.row.list[i].receiveOrderIdLine = i + 1;
            }
            addVehicleNeed(this.row).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.queryParamsMaterialCode.materialName = "";
              this.getList();
            }).catch(msgError => {
              this.disOrde = false;
            });
          }
        }
      });
    },

    validateTableData111() {
      if (this.form.customerCode == null) {
        this.$modal.msgError("请选择企业");
        return false;
      } else if (this.form.arriveTime == null) {
        this.$modal.msgError("请选择到货时间");
        return false;
      } else if (this.form.orderType == null) {
        this.$modal.msgError("请选择销售订单类型");
        return false;
      }
      return true;
    },
    //验证新增页面弹出库表格数据完整性
    validateTableData2() {
      if (this.row.list.length === 0) {
        this.$modal.msgError("请添加物料数据");
        return false;
      }
      return true;
    },
    //修改时候的验证
    validateTableData3() {
      if (this.row.list.length === 0) {
        this.$modal.msgError("不能没有物料数据");
        return false;
      }
      return true;
    },

    /** 新增页面表格删除按钮操作 */
    handleDelete2() {
      this.loadingDetail = true;
      var newArr = this.row.list.filter((v) => this.form.multipleSelection2.every((val) => val.materialCode != v.materialCode));
      this.$modal.msgSuccess("删除成功");
      this.row.list = newArr;
      this.loadingDetail = false;
      this.materialButten = false;
    },
    /** 删除按钮操作 */
    handleDelete() {
      // 已经同步到CMS的单据不允许删除
      if (this.row.cmsSyncStatus === '1') {
        this.$modal.msgError("该单据已同步到CMS，不能删除");
        return;
      }
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认删除').then(function () {
        return deleteVehicleNeed(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.cancel();
      }).catch(() => {
      });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('sale/order/export', {
        ...this.queryParams
      }, `order${new Date().getTime()}.xlsx`)
    },
    //查询新增页面添加物料模板按钮表格中的数据
    handleQueryGroupTemplate() {
      this.loadingTable4 = true;
      selectAllByTemplateCode(this.queryParamsGroupTemplate).then(response => {
        this.groupTemplateList = response.rows;
        this.totalGroupTemplate = response.total;
        this.loadingTable4 = false;
      });
    },
    /**新增页面添加物料模板按钮表格确定按钮 */
    submitFormGroupTemplate() {
      if (!this.validateTableDataTow()) {
        return;
      }
      if (!this.validateTableDatafo()) {
        return;
      } else {
        selectMaterialTemplate(this.form).then(response => {
          this.form.saleList = response.data
          for (let k = 0; k < response.data.length; k++) {
            this.$set(this.form.saleList[k], 'demandNum', response.data[k].materialNum)
          }
          this.$set(this.form, 'packingMaterialAssemblyCode', this.form.multipleSelection3[0].templateCode)
          this.openGroupTemplate = false;
          this.materialButten = true;
        });
        // this.$modal.msgSuccess("添加物料成功");
      }

    },
    //resetQueryGroupTemplate 重置新增表格按钮操作
    resetQueryGroupTemplate() {
      this.queryParamsGroupTemplate.templateTitle = "";
      this.handleQueryGroupTemplate();
      this.$nextTick(() => {
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },

    validateTableDataTow() {
      if (this.form.multipleSelection3 == 0) {
        this.$modal.msgError("请选择物料模板数据,操作失败");
        return false;
      } else {
        for (var i = 0; i < this.form.multipleSelection3.length; i++) {
          if (typeof (this.form.multipleSelection3[i].ploidy) == 'undefined') {
            this.$modal.msgError("请填写需求数量,操作失败");
            return false;
          }
        }
      }
      return true;
    },

    validateTableDatafo() {
      if (this.form.multipleSelection3.length > 1) {
        this.$modal.msgError("只能选择一个物料模板,请重新选择");
        return false;
      }
      return true;
    },


    /**
     * 释放冲突单据号
     * @param releaseBusiBillCode 要释放的单据号
     */
    releaseClash(releaseBusiBillCode) {
      //验证单据冲突
      let releaseCode = releaseBusiBillCode == null ? this.currBusiBillCode : releaseBusiBillCode;
      if (releaseCode === null || releaseCode === '' || releaseCode === undefined || this.clashedBusiBillCode === releaseCode) {
        return;
      }
      let verifyClashParams = {
        redisClashKey: this.redisClashKey,
        busiBillCode: releaseCode
      }
      releaseClash(verifyClashParams).then(response => {
      })
    },

    /**
     * 验证冲突单据号
     * @param busiBillCode  要验证的单据号
     * @returns {Promise<boolean>}
     */
    async verifyClashMth(busiBillCode) {
      let verifyFlag = false
      if (busiBillCode === null || busiBillCode === '' || busiBillCode === undefined) {
        return verifyFlag;
      }
      //验证单据冲突
      this.currBusiBillCode = busiBillCode
      let verifyClashParams = {
        redisClashKey: this.redisClashKey,
        busiBillCode: busiBillCode
      }
      await verifyClash(verifyClashParams).then(response => {
        verifyFlag = true
        this.clashedBusiBillCode = '';
      }).catch(error => {
        verifyFlag = false
        this.clashedBusiBillCode = busiBillCode;
      });
      return verifyFlag
    }


  }
};
</script>
